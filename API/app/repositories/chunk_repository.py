import logging

from pymongo.errors import OperationFailure
from pymongo.operations import SearchIndexModel

from app.core.database import get_db
from app.document_processing.chunking.recursive_chunker import Chunk
from app.factories.embedding_factory import DIMENSIONS

logger = logging.getLogger(__name__)
VECTOR_INDEX = "documentChunksVector"


async def ensure_indexes() -> None:
    db = get_db()
    if "documentChunks" not in await db.list_collection_names():
        await db.create_collection("documentChunks")
    await db.documentChunks.create_index([("userId", 1), ("documentId", 1)])
    try:
        if await db.documentChunks.list_search_indexes(VECTOR_INDEX).to_list(length=None):
            return
        await db.documentChunks.create_search_index(SearchIndexModel(
            name=VECTOR_INDEX,
            type="vectorSearch",
            definition={"fields": [
                {"type": "vector", "path": "embedding",
                 "numDimensions": DIMENSIONS, "similarity": "cosine"},
                {"type": "filter", "path": "userId"},
                {"type": "filter", "path": "notebookId"},
            ]},
        ))
    except OperationFailure as error:
        logger.warning("Vector index unavailable (MongoDB code %s).", error.code)


async def replace_for_document(
    user_id: str, notebook_id: str, document_id: str,
    chunks: list[Chunk], embeddings: list[list[float]],
) -> None:
    await delete_for_document(user_id, document_id)
    rows = [
        {
            "_id": f"{document_id}:{chunk.index}",
            "userId": user_id,
            "notebookId": notebook_id,
            "documentId": document_id,
            "page": chunk.page,
            "index": chunk.index,
            "text": chunk.text,
            "embedding": embedding,
        }
        for chunk, embedding in zip(chunks, embeddings, strict=True)
    ]
    if rows:
        await get_db().documentChunks.insert_many(rows)


async def delete_for_document(user_id: str, document_id: str) -> None:
    await get_db().documentChunks.delete_many({"userId": user_id, "documentId": document_id})
