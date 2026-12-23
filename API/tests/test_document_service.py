from io import BytesIO
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
from pymongo.errors import WriteError

from app.core.exceptions import (
    DocumentNotFound,
    DocumentNotRetryable,
    InvalidUpload,
    NotebookNotFound,
)
from app.services import document_service


@pytest.mark.parametrize(
    ("name", "contents", "status"),
    [
        ("empty.txt", b"", 400),
        ("invalid.pdf", b"not PDF", 400),
        ("binary.txt", b"\x00", 400),
        ("invalid-encoding.txt", b"\xff", 400),
        ("oversized.txt", b"a" * 33, 413),
        ("wrong.svg", b"<svg></svg>", 415),
    ],
)
def test_upload_rejections(name, contents, status):
    with pytest.raises(InvalidUpload) as rejected:
        document_service.validate_upload(name, BytesIO(contents), limit=32)
    assert rejected.value.status == status


@pytest.mark.asyncio
async def test_upload_keeps_original_under_generated_key(tmp_path, monkeypatch):
    require = AsyncMock()
    create = AsyncMock()
    monkeypatch.setattr(document_service.notebook_service, "require_owned", require)
    monkeypatch.setattr(document_service.document_repository, "create", create)
    monkeypatch.setattr(document_service, "get_settings", lambda: SimpleNamespace(
        upload_storage_dir=tmp_path, upload_max_size_mb=1,
    ))

    monkeypatch.setattr(document_service, "enqueue_ingest", AsyncMock())

    contents = b"Force and acceleration"
    saved = await document_service.upload("owner", "physics", "../lecture.txt", BytesIO(contents))

    require.assert_awaited_once_with("owner", "physics")
    create.assert_awaited_once_with(saved)
    assert saved["name"] == "lecture.txt"
    assert saved["status"] == "UPLOADED"
    assert (tmp_path / saved["storageKey"]).read_bytes() == contents


@pytest.mark.asyncio
async def test_definite_write_failure_removes_original(tmp_path, monkeypatch):
    monkeypatch.setattr(document_service.notebook_service, "require_owned", AsyncMock())
    monkeypatch.setattr(
        document_service.document_repository, "create", AsyncMock(side_effect=WriteError("failed")),
    )
    monkeypatch.setattr(document_service, "get_settings", lambda: SimpleNamespace(
        upload_storage_dir=tmp_path, upload_max_size_mb=1,
    ))

    with pytest.raises(WriteError):
        await document_service.upload("owner", "physics", "lecture.txt", BytesIO(b"note"))

    assert not list(tmp_path.iterdir())


@pytest.mark.asyncio
async def test_notebook_ownership_checked_before_file_read(monkeypatch):
    require = AsyncMock(side_effect=NotebookNotFound())
    monkeypatch.setattr(document_service.notebook_service, "require_owned", require)

    source = BytesIO(b"note")
    source.close()
    with pytest.raises(NotebookNotFound):
        await document_service.upload("other", "physics", "lecture.txt", source)

    require.assert_awaited_once_with("other", "physics")


@pytest.fixture
def stored(tmp_path, monkeypatch):
    original = tmp_path / ("a" * 32)
    original.write_bytes(b"note")
    fake = SimpleNamespace(
        original=original,
        find=AsyncMock(return_value={"_id": "doc", "status": "FAILED", "storageKey": "a" * 32}),
        reset=AsyncMock(return_value=True),
        remove=AsyncMock(),
        chunks=AsyncMock(),
        enqueue=AsyncMock(return_value=True),
    )
    monkeypatch.setattr(document_service, "enqueue_ingest", fake.enqueue)
    monkeypatch.setattr(document_service.notebook_service, "require_owned", AsyncMock())
    monkeypatch.setattr(document_service.document_repository, "find_owned", fake.find)
    monkeypatch.setattr(document_service.document_repository, "reset_failed", fake.reset)
    monkeypatch.setattr(document_service.document_repository, "delete_owned", fake.remove)
    monkeypatch.setattr(document_service.chunk_repository, "delete_for_document", fake.chunks)
    monkeypatch.setattr(
        document_service, "get_settings", lambda: SimpleNamespace(upload_storage_dir=tmp_path)
    )
    return fake


@pytest.mark.parametrize("action", ["retry", "delete"])
async def test_other_users_cannot_change_a_note(stored, monkeypatch, action):
    monkeypatch.setattr(
        document_service.notebook_service, "require_owned",
        AsyncMock(side_effect=NotebookNotFound()),
    )
    with pytest.raises(NotebookNotFound):
        await getattr(document_service, action)("other", "physics", "doc")
    stored.reset.assert_not_awaited()
    stored.remove.assert_not_awaited()
    assert stored.original.exists()


async def test_retry_requeues_a_failed_note(stored):
    await document_service.retry("owner", "physics", "doc")
    stored.reset.assert_awaited_once_with("owner", "physics", "doc")
    stored.enqueue.assert_awaited_once()


async def test_retry_refuses_a_note_that_did_not_fail(stored):
    stored.reset.return_value = False
    with pytest.raises(DocumentNotRetryable):
        await document_service.retry("owner", "physics", "doc")


async def test_delete_removes_row_chunks_and_original(stored):
    order = []
    stored.remove.side_effect = lambda *args: order.append("row")
    stored.chunks.side_effect = lambda *args: order.append("chunks")
    await document_service.delete("owner", "physics", "doc")
    assert order == ["row", "chunks"]
    assert not stored.original.exists()


async def test_delete_unknown_note(stored):
    stored.find.return_value = None
    with pytest.raises(DocumentNotFound):
        await document_service.delete("owner", "physics", "doc")
    stored.remove.assert_not_awaited()


@pytest.mark.parametrize("queued", [True, False])
async def test_upload_is_queued_after_it_is_saved(tmp_path, monkeypatch, queued):
    order = []
    monkeypatch.setattr(document_service.notebook_service, "require_owned", AsyncMock())
    monkeypatch.setattr(
        document_service.document_repository, "create",
        AsyncMock(side_effect=lambda row: order.append("saved")),
    )
    monkeypatch.setattr(document_service, "get_settings", lambda: SimpleNamespace(
        upload_storage_dir=tmp_path, upload_max_size_mb=1,
    ))
    enqueue = AsyncMock(side_effect=lambda row: order.append("queued") or queued)
    monkeypatch.setattr(document_service, "enqueue_ingest", enqueue)

    saved = await document_service.upload("owner", "physics", "note.txt", BytesIO(b"note"))

    assert order == ["saved", "queued"]
    enqueue.assert_awaited_once_with(saved)
