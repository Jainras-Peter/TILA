from dataclasses import dataclass


@dataclass
class Page:
    number: int
    text: str


@dataclass
class Chunk:
    page: int
    index: int
    text: str


def chunk_pages(pages: list[Page], size: int = 1200, overlap: int = 200) -> list[Chunk]:
    chunks: list[Chunk] = []
    for page in pages:
        text = page.text.strip()
        start = 0
        while start < len(text):
            end = start + size
            if end < len(text):
                for separator in ("\n\n", "\n", " "):
                    # Cutting inside the overlap would not move the next chunk forward.
                    cut = text.rfind(separator, start + overlap + 1, end)
                    if cut != -1:
                        end = cut
                        break
            chunks.append(Chunk(page.number, len(chunks), text[start:end].strip()))
            if end >= len(text):
                break
            start = end - overlap
    return chunks
