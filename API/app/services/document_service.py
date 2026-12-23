import asyncio
import codecs
from datetime import UTC, datetime
from pathlib import Path, PurePosixPath
from typing import BinaryIO
from uuid import uuid4

from pymongo.errors import WriteError

from app.core.config import get_settings
from app.core.exceptions import (
    DocumentNotFound,
    DocumentNotRetryable,
    InvalidUpload,
    StorageUnavailable,
)
from app.repositories import chunk_repository, document_repository
from app.services import notebook_service
from app.storage.local import BLOCK_BYTES, LocalStorage
from app.workers.queue import enqueue_ingest

MEDIA_TYPES = {
    ".pdf": "application/pdf",
    ".txt": "text/plain",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
}


def validate_upload(name: str, source: BinaryIO, limit: int) -> tuple[str, str, int]:
    filename = PurePosixPath(name.replace("\\", "/")).name.strip()
    suffix = PurePosixPath(filename).suffix.lower()
    if suffix not in MEDIA_TYPES:
        raise InvalidUpload("Choose a PDF, TXT, JPG, PNG, or WebP file.", 415)
    if len(filename) > 255 or any(ord(char) < 32 for char in filename):
        raise InvalidUpload("Use a valid file name with at most 255 characters.")

    size = source.seek(0, 2)
    source.seek(0)
    if size == 0:
        raise InvalidUpload("The file is empty.")
    if size > limit:
        raise InvalidUpload(f"Choose a file no larger than {limit // (1024 * 1024)} MB.", 413)

    header = source.read(12)
    matches = {
        ".pdf": header.startswith(b"%PDF-"),
        ".jpg": header.startswith(b"\xff\xd8\xff"),
        ".jpeg": header.startswith(b"\xff\xd8\xff"),
        ".png": header.startswith(b"\x89PNG\r\n\x1a\n"),
        ".webp": header.startswith(b"RIFF") and header[8:12] == b"WEBP",
    }
    if suffix == ".txt":
        source.seek(0)
        decoder = codecs.getincrementaldecoder("utf-8-sig")()
        try:
            while block := source.read(BLOCK_BYTES):
                if b"\x00" in block:
                    raise InvalidUpload("Save this file as UTF-8 plain text.")
                decoder.decode(block)
            decoder.decode(b"", final=True)
        except UnicodeDecodeError as error:
            raise InvalidUpload("Save this file as UTF-8 plain text.") from error
    elif not matches[suffix]:
        raise InvalidUpload("The file contents do not match its extension.")

    source.seek(0)
    return filename, MEDIA_TYPES[suffix], size


async def upload(user_id: str, notebook_id: str, name: str, source: BinaryIO) -> dict:
    await notebook_service.require_owned(user_id, notebook_id)
    settings = get_settings()
    filename, media_type, size = await asyncio.to_thread(
        validate_upload, name, source, settings.upload_max_size_mb * 1024 * 1024,
    )
    document_id = uuid4().hex
    document = {
        "_id": document_id,
        "userId": user_id,
        "notebookId": notebook_id,
        "name": filename,
        "mediaType": media_type,
        "sizeBytes": size,
        "storageKey": document_id,
        "status": "UPLOADED",
        "createdAt": datetime.now(UTC),
    }
    storage = LocalStorage(settings.upload_storage_dir)
    try:
        await asyncio.to_thread(storage.save, document_id, source)
    except OSError as error:
        raise StorageUnavailable() from error
    try:
        await document_repository.create(document)
    except WriteError:
        # A definite write rejection is safe to roll back. A lost acknowledgement
        # may have committed the row, so preserve the original in that case.
        await asyncio.to_thread(storage.delete, document_id)
        raise
    await enqueue_ingest(document)
    return document


async def locate_original(user_id: str, notebook_id: str, document_id: str) -> tuple[Path, dict]:
    document = await _require_document(user_id, notebook_id, document_id)
    storage = LocalStorage(get_settings().upload_storage_dir)
    path = storage.path(document["storageKey"])
    if not await asyncio.to_thread(path.is_file):
        raise DocumentNotFound()
    return path, document


async def _require_document(user_id: str, notebook_id: str, document_id: str) -> dict:
    await notebook_service.require_owned(user_id, notebook_id)
    document = await document_repository.find_owned(user_id, notebook_id, document_id)
    if document is None:
        raise DocumentNotFound()
    return document


async def retry(user_id: str, notebook_id: str, document_id: str) -> dict:
    await _require_document(user_id, notebook_id, document_id)
    if not await document_repository.reset_failed(user_id, notebook_id, document_id):
        raise DocumentNotRetryable()
    document = await _require_document(user_id, notebook_id, document_id)
    await enqueue_ingest(document)
    return document


async def delete(user_id: str, notebook_id: str, document_id: str) -> None:
    document = await _require_document(user_id, notebook_id, document_id)
    # Row first: a running worker then fails to finish and removes anything it wrote.
    await document_repository.delete_owned(user_id, notebook_id, document_id)
    await chunk_repository.delete_for_document(user_id, document_id)
    storage = LocalStorage(get_settings().upload_storage_dir)
    try:
        await asyncio.to_thread(storage.delete, document["storageKey"])
    except OSError as error:
        raise StorageUnavailable() from error
