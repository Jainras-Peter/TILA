from io import BytesIO
from unittest.mock import AsyncMock

import pytest
from PIL import Image
from pypdf import PdfReader, PdfWriter
from pypdf.generic import DictionaryObject, NameObject, StreamObject

from app.core.exceptions import OcrUnavailable, UnprocessableDocument
from app.document_processing import pipeline
from app.document_processing.chunking.recursive_chunker import Page
from app.document_processing.pipeline import extract_pages


async def run(tmp_path, data, media_type, ocr=None):
    path = tmp_path / "original"
    path.write_bytes(data)
    ocr = ocr or AsyncMock(return_value="ocr text")
    return await extract_pages(path, media_type, ocr, AsyncMock()), ocr


def blank_pdf(pages=1, password=None):
    writer = PdfWriter()
    for _ in range(pages):
        writer.add_blank_page(width=200, height=200)
    if password:
        writer.encrypt(password)
    out = BytesIO()
    writer.write(out)
    return out.getvalue()


def image_pdf_with_header(text):
    image = BytesIO()
    Image.new("RGB", (100, 100), "white").save(image, "PDF")
    writer = PdfWriter(clone_from=PdfReader(image))
    page = writer.pages[0]
    font = DictionaryObject({
        NameObject("/Type"): NameObject("/Font"),
        NameObject("/Subtype"): NameObject("/Type1"),
        NameObject("/BaseFont"): NameObject("/Helvetica"),
    })
    page[NameObject("/Resources")][NameObject("/Font")] = DictionaryObject(
        {NameObject("/F9"): writer._add_object(font)}
    )
    stream = StreamObject()
    original = page[NameObject("/Contents")].get_object().get_data()
    stream.set_data(original + f"\nBT /F9 2 Tf 1 1 Td ({text}) Tj ET".encode())
    page[NameObject("/Contents")] = writer._add_object(stream)
    out = BytesIO()
    writer.write(out)
    return out.getvalue()


async def test_txt_is_one_page(tmp_path):
    pages, ocr = await run(tmp_path, "\ufeffForce".encode(), "text/plain")
    assert pages == [Page(1, "Force")]
    ocr.assert_not_awaited()


async def test_blank_pdf_page_goes_to_ocr(tmp_path):
    pages, ocr = await run(tmp_path, blank_pdf(), "application/pdf")
    assert pages == [Page(1, "ocr text")]
    ocr.assert_awaited_once()


async def test_image_page_with_short_header_goes_to_ocr(tmp_path):
    data = image_pdf_with_header("A" * 40)
    assert "A" * 40 in PdfReader(BytesIO(data)).pages[0].extract_text()
    _, ocr = await run(tmp_path, data, "application/pdf")
    ocr.assert_awaited_once()


async def test_exif_rotation_applied(tmp_path):
    image = Image.new("RGB", (40, 20), "white")
    exif = image.getexif()
    exif[274] = 6
    out = BytesIO()
    image.save(out, "JPEG", exif=exif)
    seen = []

    async def ocr(data):
        seen.append(Image.open(BytesIO(data)).size)
        return "note"

    await run(tmp_path, out.getvalue(), "image/jpeg", ocr)
    assert seen == [(20, 40)]


@pytest.mark.parametrize(
    "data", [blank_pdf(password="secret"), b"%PDF-garbage", blank_pdf(pages=201)],
    ids=["encrypted", "corrupt", "too_long"],
)
async def test_unprocessable_pdf(tmp_path, data):
    with pytest.raises(UnprocessableDocument):
        await run(tmp_path, data, "application/pdf")


async def test_ocr_error_propagates(tmp_path):
    with pytest.raises(RuntimeError):
        await run(tmp_path, blank_pdf(), "application/pdf", AsyncMock(side_effect=RuntimeError()))


def pdf_with(content: str, form_image: bool = False):
    """One page with a real font, the given content stream and optionally an image in a form."""
    writer = PdfWriter()
    page = writer.add_blank_page(width=200, height=200)
    font = DictionaryObject({
        NameObject("/Type"): NameObject("/Font"),
        NameObject("/Subtype"): NameObject("/Type1"),
        NameObject("/BaseFont"): NameObject("/Helvetica"),
    })
    resources = DictionaryObject({NameObject("/Font"): DictionaryObject(
        {NameObject("/F9"): writer._add_object(font)}
    )})
    if form_image:
        source = BytesIO()
        Image.new("RGB", (100, 100), "black").save(source, "PDF")
        inner = PdfReader(source).pages[0]
        form = StreamObject()
        form.set_data(inner.get_contents().get_data())
        form.update({
            NameObject("/Type"): NameObject("/XObject"),
            NameObject("/Subtype"): NameObject("/Form"),
            NameObject("/BBox"): inner.mediabox.clone(writer),
            NameObject("/Resources"): inner["/Resources"].clone(writer),
        })
        resources[NameObject("/XObject")] = DictionaryObject(
            {NameObject("/Fm0"): writer._add_object(form)}
        )
        content += "\nq /Fm0 Do Q"
    page[NameObject("/Resources")] = resources
    stream = StreamObject()
    stream.set_data(content.encode("latin-1"))
    page[NameObject("/Contents")] = writer._add_object(stream)
    out = BytesIO()
    writer.write(out)
    return out.getvalue()


def typed(text):
    return f"BT /F9 2 Tf 1 1 Td ({text}) Tj ET"


INLINE_IMAGE = "\nq 100 0 0 100 0 0 cm BI /W 1 /H 1 /CS /G /BPC 8 ID \x00 EI Q"


@pytest.mark.parametrize(
    "data",
    [pdf_with(typed("A" * 40), form_image=True), pdf_with(typed("A" * 40) + INLINE_IMAGE)],
    ids=["form_xobject", "inline"],
)
async def test_nested_and_inline_images_go_to_ocr(tmp_path, data):
    _, ocr = await run(tmp_path, data, "application/pdf")
    ocr.assert_awaited_once()


async def test_without_ocr_readable_pages_are_kept(tmp_path):
    writer = PdfWriter(clone_from=PdfReader(BytesIO(pdf_with(typed("Thank you")))))
    writer.add_blank_page(width=200, height=200)
    out = BytesIO()
    writer.write(out)
    ocr = AsyncMock(side_effect=OcrUnavailable("no engine"))

    pages, _ = await run(tmp_path, out.getvalue(), "application/pdf", ocr)

    assert pages == [Page(1, "Thank you"), Page(2, "")]


async def test_without_ocr_a_scan_fails_with_the_reason(tmp_path):
    ocr = AsyncMock(side_effect=OcrUnavailable("no engine"))
    with pytest.raises(UnprocessableDocument, match="no engine"):
        await run(tmp_path, blank_pdf(), "application/pdf", ocr)


async def test_huge_page_is_not_rendered_at_full_size(tmp_path, monkeypatch):
    sizes = []
    real = pipeline._jpeg
    monkeypatch.setattr(pipeline, "_jpeg", lambda image: sizes.append(image.size) or real(image))
    writer = PdfWriter()
    writer.add_blank_page(width=14400, height=7200)
    out = BytesIO()
    writer.write(out)

    await run(tmp_path, out.getvalue(), "application/pdf")

    assert max(sizes[0]) <= 2001


async def test_transparent_png_is_put_on_white(tmp_path):
    out = BytesIO()
    Image.new("RGBA", (20, 20), (0, 0, 0, 0)).save(out, "PNG")
    seen = []

    async def ocr(data):
        seen.append(Image.open(BytesIO(data)).convert("L").getextrema())
        return "note"

    await run(tmp_path, out.getvalue(), "image/png", ocr)
    assert seen[0][0] > 250
