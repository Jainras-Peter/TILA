import asyncio
from types import SimpleNamespace
from uuid import uuid4

import pytest
import redis.asyncio
from bullmq import Queue, Worker
from redis.exceptions import ConnectionError as RedisConnectionError

from app.workers import queue

DOCUMENT = {"_id": "doc", "userId": "owner", "notebookId": "physics", "name": "secret.pdf"}


class FakeQueue:
    def __init__(self, add):
        self.add_impl = add
        self.added = []

    async def add(self, name, data, opts):
        self.added.append((name, data, opts))
        await self.add_impl()

    async def close(self):
        pass


def use(monkeypatch, fake):
    monkeypatch.setattr(queue, "_queue", fake)


async def ok():
    pass


async def test_job_carries_only_ids_and_dedupes_on_the_document(monkeypatch):
    fake = FakeQueue(ok)
    use(monkeypatch, fake)

    assert await queue.enqueue_ingest(DOCUMENT) is True

    name, data, opts = fake.added[0]
    assert name == "document.ingest"
    assert data == {"userId": "owner", "documentId": "doc", "notebookId": "physics"}
    assert opts["deduplication"] == {"id": "doc"}
    assert opts["attempts"] == 3


@pytest.mark.parametrize("failure", ["refused", "hang"])
async def test_unreachable_redis_returns_false(monkeypatch, failure):
    async def add():
        if failure == "refused":
            raise RedisConnectionError("refused")
        await asyncio.sleep(60)

    use(monkeypatch, FakeQueue(add))
    monkeypatch.setattr(queue, "ENQUEUE_TIMEOUT", 0.05)

    assert await queue.enqueue_ingest(DOCUMENT) is False
    assert queue._queue is None  # a half-used connection is not reused


async def test_dedupe_is_released_when_a_job_finishes(monkeypatch):
    """Against a real Redis, on a throwaway prefix."""
    url = queue.get_settings().redis_url
    client = redis.asyncio.from_url(url)
    try:
        await client.ping()
    except RedisConnectionError:
        pytest.skip("Redis is not running")
    prefix = f"tila-test-{uuid4().hex[:8]}"
    monkeypatch.setattr(
        queue, "get_settings", lambda: SimpleNamespace(redis_url=url, queue_prefix=prefix)
    )
    monkeypatch.setattr(queue, "_queue", None)
    inspect = Queue(queue.QUEUE, {"connection": url, "prefix": prefix})
    fail = False
    finished = asyncio.Queue()

    async def handle(job, token):
        if fail:
            raise RuntimeError("boom")

    async def run_one():
        worker = Worker(queue.QUEUE, handle, {"connection": url, "prefix": prefix})
        worker.on("completed", lambda *args: finished.put_nowait(1))
        worker.on("failed", lambda *args: finished.put_nowait(1))
        await asyncio.wait_for(finished.get(), 10)
        await worker.close()

    try:
        await queue.enqueue_ingest(DOCUMENT)
        await queue.enqueue_ingest(DOCUMENT)
        assert (await inspect.getJobCounts("waiting"))["waiting"] == 1
        await run_one()
        await queue.enqueue_ingest(DOCUMENT)
        assert (await inspect.getJobCounts("waiting"))["waiting"] == 1

        fail = True
        monkeypatch.setitem(queue.JOB_OPTIONS, "attempts", 1)
        await inspect.drain()
        await queue.enqueue_ingest({**DOCUMENT, "_id": "other"})
        await run_one()
        await queue.enqueue_ingest({**DOCUMENT, "_id": "other"})
        assert (await inspect.getJobCounts("waiting"))["waiting"] == 1
    finally:
        await queue.close_queue()
        await inspect.close()
        keys = [key async for key in client.scan_iter(f"{prefix}:*")]
        if keys:
            await client.delete(*keys)
        await client.aclose()
