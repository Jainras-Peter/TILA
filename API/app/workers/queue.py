"""The document.ingest job contract and its producer."""

import asyncio
import logging

from bullmq import Queue
from redis.exceptions import RedisError

from app.core.config import get_settings

logger = logging.getLogger(__name__)
QUEUE = "ingest"
JOB = "document.ingest"
ENQUEUE_TIMEOUT = 2
JOB_OPTIONS = {
    "attempts": 3,
    "backoff": {"type": "exponential", "delay": 5000},
    "removeOnComplete": {"age": 3600, "count": 1000},
    "removeOnFail": {"age": 7 * 24 * 3600},
}

_queue: Queue | None = None


async def enqueue_ingest(document: dict) -> bool:
    """False when Redis is unreachable; the sweep queues the document later."""
    global _queue
    try:
        if _queue is None:
            settings = get_settings()
            _queue = Queue(
                QUEUE, {"connection": settings.redis_url, "prefix": settings.queue_prefix}
            )
        payload = {
            "userId": document["userId"],
            "documentId": document["_id"],
            "notebookId": document["notebookId"],
        }
        options = {**JOB_OPTIONS, "deduplication": {"id": document["_id"]}}
        await asyncio.wait_for(_queue.add(JOB, payload, options), ENQUEUE_TIMEOUT)
    except (RedisError, TimeoutError, OSError) as error:
        logger.warning(
            "Could not queue documentId=%s (%s).", document["_id"], type(error).__name__
        )
        _queue = None
        return False
    return True


async def close_queue() -> None:
    global _queue
    if _queue is not None:
        await _queue.close()
        _queue = None
