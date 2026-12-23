from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from app.core.exceptions import UnprocessableDocument
from app.document_processing.chunking.recursive_chunker import Page
from app.services import ingestion_service as service


def document(**changes):
    return {
        "_id": "doc", "userId": "owner", "notebookId": "physics", "claimId": "claim",
        "storageKey": "a" * 32, "mediaType": "application/pdf", "attempts": 1, **changes,
    }


@pytest.fixture
def fakes(tmp_path, monkeypatch):
    (tmp_path / ("a" * 32)).write_bytes(b"original")
    fake = SimpleNamespace(
        extract=AsyncMock(return_value=[Page(1, "Force is mass times acceleration.")]),
        finish=AsyncMock(return_value=True),
        still=AsyncMock(return_value=True),
        find=AsyncMock(return_value=None),
        replace=AsyncMock(),
        delete=AsyncMock(),
    )
    monkeypatch.setattr(service, "extract_pages", fake.extract)
    monkeypatch.setattr(service, "embed_documents", lambda texts: [[0.5]] * len(texts))
    monkeypatch.setattr(service.document_repository, "finish", fake.finish)
    monkeypatch.setattr(service.document_repository, "still_claimed", fake.still)
    monkeypatch.setattr(service.document_repository, "find_owned", fake.find)
    monkeypatch.setattr(service.chunk_repository, "replace_for_document", fake.replace)
    monkeypatch.setattr(service.chunk_repository, "delete_for_document", fake.delete)
    monkeypatch.setattr(
        service, "get_settings", lambda: SimpleNamespace(upload_storage_dir=tmp_path)
    )
    return fake


def outcome(fakes):
    return fakes.finish.await_args.args[2:]


async def test_success(fakes):
    await service.process(document())
    assert outcome(fakes) == ("READY", [], None)
    fakes.replace.assert_awaited_once()


async def test_empty_page_is_reported(fakes):
    fakes.extract.return_value = [Page(1, "one"), Page(2, ""), Page(3, "three")]
    await service.process(document())
    assert outcome(fakes) == ("READY", [2], None)


async def test_no_text_at_all_fails(fakes):
    fakes.extract.return_value = [Page(1, "")]
    await service.process(document())
    assert outcome(fakes) == (
        "FAILED", [1], "No readable text was found. Upload a sharper, well-lit copy.",
    )
    fakes.delete.assert_awaited_once_with("owner", "doc")


async def test_unprocessable_file_fails_with_its_message(fakes):
    fakes.extract.side_effect = UnprocessableDocument("Split it.")
    await service.process(document())
    assert outcome(fakes) == ("FAILED", [], "Split it.")


async def test_missing_original(fakes):
    await service.process(document(storageKey="b" * 32))
    assert outcome(fakes)[2] == "The original file is missing. Delete it and upload it again."


async def test_unexpected_error_is_raised_for_the_queue_to_retry(fakes):
    fakes.extract.side_effect = RuntimeError("secret detail")
    with pytest.raises(RuntimeError):
        await service.process(document())
    fakes.finish.assert_not_awaited()


@pytest.mark.parametrize("attempts", [3, 4])
async def test_attempts_run_out(fakes, attempts):
    fakes.extract.side_effect = RuntimeError("secret detail")
    await service.process(document(attempts=attempts))
    assert outcome(fakes) == ("FAILED", [], "Processing failed. Try again.")
    assert fakes.extract.await_count == (1 if attempts == 3 else 0)


async def test_deleted_while_processing_leaves_no_chunks(fakes):
    fakes.finish.return_value = False
    await service.process(document())
    fakes.delete.assert_awaited_once_with("owner", "doc")


async def test_progress_checks_the_claim(fakes):
    await service.process(document())
    fakes.still.reset_mock()  # process() also checks before embedding
    await fakes.extract.await_args.args[3]()
    fakes.still.assert_awaited_once_with("doc", "claim")


async def test_rerun_writes_the_same_chunk_positions(fakes):
    await service.process(document())
    await service.process(document(attempts=2))
    first, second = fakes.replace.await_args_list
    assert first == second


async def stop_on_first_page(path, media_type, ocr, on_page):
    await on_page()
    raise AssertionError("kept going after losing the claim")


async def test_deleted_note_stops_and_leaves_no_chunks(fakes):
    fakes.still.return_value = False
    fakes.extract.side_effect = stop_on_first_page
    await service.process(document())
    fakes.finish.assert_not_awaited()
    fakes.replace.assert_not_awaited()
    fakes.delete.assert_awaited_once_with("owner", "doc")


@pytest.mark.parametrize("where", ["while_extracting", "at_finish"])
async def test_an_overtaken_run_keeps_the_newer_runs_chunks(fakes, where):
    fakes.find.return_value = {"_id": "doc"}  # the row still exists: another run owns it
    if where == "while_extracting":
        fakes.still.return_value = False
        fakes.extract.side_effect = stop_on_first_page
    else:
        fakes.finish.return_value = False
    await service.process(document())
    fakes.delete.assert_not_awaited()
