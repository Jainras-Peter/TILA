import asyncio
import logging

from app.core.config import get_settings
from app.core.exceptions import UnprocessableDocument
from app.document_processing.chunking.recursive_chunker import chunk_pages
from app.document_processing.ocr import ocr_page
from app.document_processing.pipeline import extract_pages
from app.factories.embedding_factory import embed_documents
from app.repositories import chunk_repository, document_repository
from app.storage.local import LocalStorage

logger = logging.getLogger(__name__)
MAX_ATTEMPTS = 3
GAVE_UP = "Processing failed. Try again."


class _ClaimLost(Exception):
    """The document was deleted, or a newer run took it over."""


async def process(document: dict) -> None:
    document_id, claim_id = document["_id"], document["claimId"]
    attempts = document["attempts"]
    # A file that crashes the process never reaches the except below, so count claims too.
    if attempts > MAX_ATTEMPTS:
        await _finish(document, "FAILED", [], GAVE_UP)
        return

    async def on_page() -> None:
        if not await document_repository.still_claimed(document_id, claim_id):
            raise _ClaimLost

    unreadable: list[int] = []
    try:
        path = LocalStorage(get_settings().upload_storage_dir).path(document["storageKey"])
        if not await asyncio.to_thread(path.is_file):
            raise UnprocessableDocument(
                "The original file is missing. Delete it and upload it again."
            )
        pages = await extract_pages(path, document["mediaType"], ocr_page, on_page)
        unreadable = [page.number for page in pages if not page.text]
        chunks = chunk_pages(pages)
        if not chunks:
            raise UnprocessableDocument(
                "No readable text was found. Upload a sharper, well-lit copy."
            )
        await on_page()
        embeddings = await asyncio.to_thread(embed_documents, [chunk.text for chunk in chunks])
        await chunk_repository.replace_for_document(
            document["userId"], document["notebookId"], document_id, chunks, embeddings
        )
    except _ClaimLost:
        await _delete_chunks_if_gone(document)
    except UnprocessableDocument as error:
        await _finish(document, "FAILED", unreadable, str(error))
    except Exception:
        logger.exception("Ingestion failed documentId=%s attempt=%s", document_id, attempts)
        if attempts < MAX_ATTEMPTS:
            raise  # the queue retries it
        await _finish(document, "FAILED", unreadable, GAVE_UP)
    else:
        await _finish(document, "READY", unreadable, None)


async def _finish(document: dict, status: str, unreadable: list[int], reason: str | None) -> None:
    kept = await document_repository.finish(
        document["_id"], document["claimId"], status, unreadable, reason
    )
    if not kept:
        await _delete_chunks_if_gone(document)
    elif status == "FAILED":
        await chunk_repository.delete_for_document(document["userId"], document["_id"])
    logger.info("Ingestion %s documentId=%s", status, document["_id"])


async def _delete_chunks_if_gone(document: dict) -> None:
    """A deleted note must not stay searchable; a newer run's chunks must survive."""
    row = await document_repository.find_owned(
        document["userId"], document["notebookId"], document["_id"]
    )
    if row is None:
        await chunk_repository.delete_for_document(document["userId"], document["_id"])
