import asyncio
from collections.abc import Awaitable, Callable
from io import BytesIO
from pathlib import Path

import pypdfium2
import pypdfium2.raw as pdfium_c
from PIL import Image, ImageOps, UnidentifiedImageError
from pypdf import PdfReader
from pypdf.errors import PyPdfError

from app.core.exceptions import OcrUnavailable, UnprocessableDocument
from app.document_processing.chunking.recursive_chunker import Page

# Takes JPEG bytes; an empty result means the page is unreadable.
Ocr = Callable[[bytes], Awaitable[str]]
OnPage = Callable[[], Awaitable[None]]

MAX_PAGES = 200
MAX_IMAGE_SIDE = 2000
UNOPENABLE = "This file could not be opened. Export it again and re-upload."


def _jpeg(image: Image.Image) -> bytes:
    image = ImageOps.exif_transpose(image)
    if image.mode in ("RGBA", "LA", "PA") or "transparency" in image.info:
        # Transparent pixels would otherwise turn black and hide dark ink.
        image = image.convert("RGBA")
        image = Image.alpha_composite(Image.new("RGBA", image.size, "white"), image)
    image = image.convert("RGB")
    image.thumbnail((MAX_IMAGE_SIDE, MAX_IMAGE_SIDE))
    out = BytesIO()
    image.save(out, "JPEG", quality=90)
    return out.getvalue()


def _load_image(path: Path) -> bytes:
    try:
        with Image.open(path) as image:
            return _jpeg(image)
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as error:
        raise UnprocessableDocument(UNOPENABLE) from error


def _open_pdf(path: Path) -> PdfReader:
    try:
        reader = PdfReader(path)
        if reader.is_encrypted and not reader.decrypt(""):
            raise UnprocessableDocument(
                "This PDF is password protected. Remove the password and upload it again."
            )
        count = len(reader.pages)
    except (PyPdfError, ValueError, KeyError) as error:
        raise UnprocessableDocument(UNOPENABLE) from error
    if count > MAX_PAGES:
        raise UnprocessableDocument(
            f"This file has more than {MAX_PAGES} pages. Split it and upload the parts."
        )
    return reader


def _has_image(path: Path, index: int) -> bool:
    # PDFium also finds inline images and images nested in form XObjects.
    with pypdfium2.PdfDocument(path) as pdf:
        return any(pdf[index].get_objects(filter=[pdfium_c.FPDF_PAGEOBJ_IMAGE]))


def _direct_text(path: Path, reader: PdfReader, index: int) -> tuple[str, bool]:
    """Returns the page's own text and whether the page still needs OCR."""
    try:
        text = reader.pages[index].extract_text().strip()
        has_image = len(text) < 200 and _has_image(path, index)
    except Exception:  # damaged pages raise many types; rendering may still work
        return "", True
    return text, len(text) < 20 or has_image


def _render(path: Path, index: int) -> bytes:
    try:
        with pypdfium2.PdfDocument(path) as pdf:
            page = pdf[index]
            # Cap before rendering: a huge page size would otherwise take gigabytes.
            scale = min(200 / 72, MAX_IMAGE_SIDE / max(page.get_size()))
            return _jpeg(page.render(scale=scale).to_pil())
    except pypdfium2.PdfiumError as error:
        raise UnprocessableDocument(UNOPENABLE) from error


async def extract_pages(path: Path, media_type: str, ocr: Ocr, on_page: OnPage) -> list[Page]:
    if media_type == "text/plain":
        text = await asyncio.to_thread(path.read_text, "utf-8-sig")
        return [Page(1, text.strip())]
    if media_type.startswith("image/"):
        try:
            text = await ocr(await asyncio.to_thread(_load_image, path))
        except OcrUnavailable as error:
            raise UnprocessableDocument(str(error)) from error
        await on_page()
        return [Page(1, text.strip())]

    reader = await asyncio.to_thread(_open_pdf, path)
    pages = []
    unavailable = None
    for index in range(len(reader.pages)):
        text, needs_ocr = await asyncio.to_thread(_direct_text, path, reader, index)
        if needs_ocr:
            try:
                image = await asyncio.to_thread(_render, path, index)
                text = (await ocr(image)).strip() or text
            except OcrUnavailable as error:
                unavailable = error
        pages.append(Page(index + 1, text))
        await on_page()
    if unavailable and not any(page.text for page in pages):
        raise UnprocessableDocument(str(unavailable))
    return pages
