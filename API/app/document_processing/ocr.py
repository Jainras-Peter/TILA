from app.core.exceptions import OcrUnavailable


async def ocr_page(image: bytes) -> str:
    # shortcut: no engine until scripts/compare_ocr.py is run on real samples and one is chosen.
    raise OcrUnavailable(
        "Scanned and handwritten pages can't be read yet. Retry after OCR is set up."
    )
