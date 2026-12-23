"""Run from API with: python -m scripts.verify_ingestion

Uses a throwaway database and upload folder, then removes both.
"""

import asyncio
import os
import tempfile
import time
from datetime import UTC, datetime, timedelta
from io import BytesIO
from uuid import uuid4

from PIL import Image

DATABASE = f"tila_verify_{uuid4().hex[:8]}"
UPLOADS = tempfile.TemporaryDirectory()
os.environ["MONGODB_DB_NAME"] = DATABASE
os.environ["UPLOAD_STORAGE_DIR"] = UPLOADS.name

from app.core import database  # noqa: E402  (settings must see the overrides above)
from app.factories.embedding_factory import embed_documents  # noqa: E402
from app.repositories import chunk_repository, document_repository  # noqa: E402
from app.services import document_service, ingestion_service, notebook_service  # noqa: E402

NOTE = b"Newton's second law says that force equals mass times acceleration."


async def search(user_id: str, notebook_id: str) -> list[str]:
    cursor = database.get_db().documentChunks.aggregate([
        {"$vectorSearch": {
            "index": chunk_repository.VECTOR_INDEX,
            "path": "embedding",
            "queryVector": embed_documents(["What does force equal?"])[0],
            "filter": {"userId": user_id, "notebookId": notebook_id},
            "exact": True,
            "limit": 5,
        }},
        {"$project": {"documentId": 1}},
    ])
    return [row["documentId"] async for row in cursor]


async def eventually(check) -> None:
    deadline = time.monotonic() + 120
    while not await check():
        if time.monotonic() > deadline:
            raise AssertionError("Atlas search did not catch up within 120 seconds.")
        await asyncio.sleep(2)


async def status(document_id: str) -> dict:
    return await database.get_db().documents.find_one({"_id": document_id})


async def main() -> None:
    await database.connect_to_mongo()
    try:
        await document_repository.ensure_indexes()
        await chunk_repository.ensure_indexes()
        notebook = (await notebook_service.create("studentA", "Physics"))["_id"]
        note = await document_service.upload("studentA", notebook, "note.txt", BytesIO(NOTE))
        picture = BytesIO()
        Image.new("RGB", (50, 50), "white").save(picture, "PNG")
        picture.seek(0)
        photo = await document_service.upload("studentA", notebook, "photo.png", picture)

        # A crash after claiming: the expired lease is claimed again.
        first = await document_repository.claim_next()
        assert first["_id"] == note["_id"]
        await ingestion_service.process(first)
        await database.get_db().documents.update_one(
            {"_id": note["_id"]},
            {"$set": {"status": "PROCESSING",
                      "leaseUntil": datetime.now(UTC) - timedelta(seconds=1)}},
        )
        again = await document_repository.claim_next()
        assert again["_id"] == note["_id"] and again["attempts"] == 2
        await ingestion_service.process(again)
        assert (await status(note["_id"]))["status"] == "READY"
        assert await database.get_db().documentChunks.count_documents({}) == 1
        print("PASS ready, recovered after a crash, no duplicate chunks")

        await ingestion_service.process(await document_repository.claim_next())
        failed = await status(photo["_id"])
        assert failed["status"] == "FAILED" and failed["failureReason"]
        await document_service.retry("studentA", notebook, photo["_id"])
        assert (await status(photo["_id"]))["status"] == "UPLOADED"
        print("PASS unreadable file fails with a reason and can be retried")

        async def found() -> bool:
            return await search("studentA", notebook) == [note["_id"]]

        await eventually(found)
        assert await search("studentB", notebook) == []
        print("PASS search returns the note to its owner only")

        await document_service.delete("studentA", notebook, note["_id"])

        async def gone() -> bool:
            return await search("studentA", notebook) == []

        await eventually(gone)
        print("PASS deleted note no longer appears")
    finally:
        await database.get_client().drop_database(DATABASE)
        await database.close_mongo_connection()
        UPLOADS.cleanup()


if __name__ == "__main__":
    asyncio.run(main())
