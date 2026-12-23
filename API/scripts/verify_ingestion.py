"""Run from API with: python -m scripts.verify_ingestion

Uses a throwaway database and upload folder, then removes both.
"""

import asyncio
import os
import signal
import subprocess
import sys
import tempfile
import time
from io import BytesIO
from uuid import uuid4

import redis.asyncio
from PIL import Image

DATABASE = f"tila_verify_{uuid4().hex[:8]}"
UPLOADS = tempfile.TemporaryDirectory()
os.environ["MONGODB_DB_NAME"] = DATABASE
os.environ["UPLOAD_STORAGE_DIR"] = UPLOADS.name

from app.core import database  # noqa: E402  (settings must see the overrides above)
from app.core.config import get_settings  # noqa: E402
from app.factories.embedding_factory import embed_documents  # noqa: E402
from app.repositories import chunk_repository, document_repository  # noqa: E402
from app.services import document_service, notebook_service  # noqa: E402
from app.workers import queue  # noqa: E402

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


async def eventually(check, every: float = 2) -> None:
    deadline = time.monotonic() + 120
    while not await check():
        if time.monotonic() > deadline:
            raise AssertionError("Atlas search did not catch up within 120 seconds.")
        await asyncio.sleep(every)


async def status(document_id: str) -> dict:
    return await database.get_db().documents.find_one({"_id": document_id})


def start_worker() -> subprocess.Popen:
    return subprocess.Popen(
        [sys.executable, "-m", "app.worker"],
        env={**os.environ, "JOB_ROLE": "WORKER"},
        start_new_session=True,
    )


def stop_worker(worker: subprocess.Popen, sig: int = signal.SIGTERM) -> None:
    if worker.poll() is None:
        os.killpg(worker.pid, sig)
        worker.wait(timeout=60)


async def reaches(document_id: str, wanted: str) -> None:
    async def check() -> bool:
        return (await status(document_id))["status"] == wanted

    await eventually(check)


async def chunk_count(document_id: str) -> int:
    return await database.get_db().documentChunks.count_documents({"documentId": document_id})


async def main() -> None:
    await database.connect_to_mongo()
    settings = get_settings()
    redis_url = settings.redis_url
    worker = None
    try:
        await document_repository.ensure_indexes()
        await chunk_repository.ensure_indexes()
        notebook = (await notebook_service.create("studentA", "Physics"))["_id"]

        async def upload(name: str, data: bytes) -> dict:
            return await document_service.upload("studentA", notebook, name, BytesIO(data))

        # Redis down: the upload is kept, and the worker's sweep queues it on start.
        settings.redis_url = "redis://localhost:1/0"
        await queue.close_queue()
        note = await upload("note.txt", NOTE)
        assert (await status(note["_id"]))["status"] == "UPLOADED"
        settings.redis_url = redis_url
        worker = start_worker()
        await reaches(note["_id"], "READY")
        assert await chunk_count(note["_id"]) == 1
        print("PASS upload survives Redis being down and the sweep processes it")

        picture = BytesIO()
        Image.new("RGB", (50, 50), "white").save(picture, "PNG")
        photo = await upload("photo.png", picture.getvalue())
        await reaches(photo["_id"], "FAILED")
        assert (await status(photo["_id"]))["failureReason"]
        await document_service.retry("studentA", notebook, photo["_id"])
        await reaches(photo["_id"], "FAILED")
        assert (await status(photo["_id"]))["attempts"] == 1
        print("PASS unreadable file fails with a reason and can be retried through the queue")

        big = await upload("big.txt", NOTE * 30000)  # long enough to be killed mid-embedding

        async def processing() -> bool:
            return (await status(big["_id"]))["status"] == "PROCESSING"

        await eventually(processing, every=0.1)
        stop_worker(worker, signal.SIGKILL)
        assert (await status(big["_id"]))["status"] == "PROCESSING"
        worker = start_worker()
        await reaches(big["_id"], "READY")
        row = await status(big["_id"])
        ids = await database.get_db().documentChunks.distinct("index", {"documentId": big["_id"]})
        assert row["attempts"] == 2 and len(ids) == await chunk_count(big["_id"])
        print("PASS a killed worker's file is picked up again with no duplicate chunks")
        await document_service.delete("studentA", notebook, big["_id"])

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
        if worker:
            stop_worker(worker)
        await queue.close_queue()
        client = redis.asyncio.from_url(redis_url)
        keys = [key async for key in client.scan_iter(f"{settings.queue_prefix}:*")]
        if keys:
            await client.delete(*keys)
        await client.aclose()
        await database.get_client().drop_database(DATABASE)
        await database.close_mongo_connection()
        UPLOADS.cleanup()


if __name__ == "__main__":
    asyncio.run(main())
