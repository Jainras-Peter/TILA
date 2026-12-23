from unittest.mock import AsyncMock, MagicMock

from pymongo.errors import OperationFailure

from app.document_processing.chunking.recursive_chunker import Chunk
from app.repositories import chunk_repository


def fake_db(monkeypatch):
    collection = AsyncMock()
    collection.list_search_indexes = MagicMock()
    collection.list_search_indexes.return_value.to_list = AsyncMock(return_value=[])
    db = MagicMock()
    db.documentChunks = collection
    db.list_collection_names = AsyncMock(return_value=["documentChunks"])
    monkeypatch.setattr(chunk_repository, "get_db", lambda: db)
    return collection


async def test_replace_deletes_owned_rows_before_inserting(monkeypatch):
    collection = fake_db(monkeypatch)

    await chunk_repository.replace_for_document(
        "owner", "physics", "doc", [Chunk(2, 0, "Force")], [[0.5]]
    )

    assert [call[0] for call in collection.method_calls] == ["delete_many", "insert_many"]
    collection.delete_many.assert_awaited_once_with({"userId": "owner", "documentId": "doc"})
    assert collection.insert_many.await_args.args[0] == [{
        "_id": "doc:0", "userId": "owner", "notebookId": "physics", "documentId": "doc",
        "page": 2, "index": 0, "text": "Force", "embedding": [0.5],
    }]


async def test_replace_with_no_chunks_only_deletes(monkeypatch):
    collection = fake_db(monkeypatch)
    await chunk_repository.replace_for_document("owner", "physics", "doc", [], [])
    collection.insert_many.assert_not_awaited()


async def test_missing_vector_search_does_not_stop_startup(monkeypatch):
    collection = fake_db(monkeypatch)
    collection.create_search_index.side_effect = OperationFailure("no search")
    await chunk_repository.ensure_indexes()
    collection.create_search_index.assert_awaited_once()
