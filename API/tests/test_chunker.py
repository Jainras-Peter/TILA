from app.document_processing.chunking.recursive_chunker import Page, chunk_pages


def test_chunks_keep_page_and_number_across_document():
    chunks = chunk_pages([Page(1, "a " * 1000), Page(2, ""), Page(3, "Force is mass.")])
    assert [c.index for c in chunks] == list(range(len(chunks)))
    assert {c.page for c in chunks} == {1, 3}
    assert all(0 < len(c.text) <= 1200 for c in chunks)
    assert chunks[-1].text == "Force is mass."


def test_long_text_without_spaces_still_splits():
    assert len(chunk_pages([Page(1, "x" * 3000)])) == 3
