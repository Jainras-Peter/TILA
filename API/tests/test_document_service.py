from io import BytesIO
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
from pymongo.errors import WriteError

from app.core.exceptions import InvalidUpload, NotebookNotFound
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
