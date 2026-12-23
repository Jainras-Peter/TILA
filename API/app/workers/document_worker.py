import asyncio
import logging

from bullmq import Job, Worker

from app.core.config import get_settings
from app.repositories import document_repository
from app.services import ingestion_service
from app.workers.queue import QUEUE, enqueue_ingest

logger = logging.getLogger(__name__)
LOCK_MS = 30_000
SWEEP_SECONDS = 60
SHUTDOWN_SECONDS = 25
RESTART_SECONDS = 5

_worker: Worker | None = None
_sweeper: asyncio.Task | None = None
_consumer: asyncio.Task | None = None


async def handle(job: Job, token: str) -> None:
    document = await document_repository.claim(job.data["userId"], job.data["documentId"])
    if document:  # otherwise deleted, or already finished
        await ingestion_service.process(document)


async def sweep() -> int:
    """Queues anything Redis never received or lost. Deduplication ignores the rest."""
    pending = await document_repository.list_pending()
    for document in pending:
        await enqueue_ingest(document)
    return len(pending)


async def _sweep_forever() -> None:
    while True:
        try:
            await sweep()
        except Exception:
            logger.exception("Ingestion sweep failed")
        await asyncio.sleep(SWEEP_SECONDS)


def _log_failed(job: Job | None, error: Exception) -> None:
    if job:
        logger.warning(
            "Ingestion job failed documentId=%s attempt=%s (%s)",
            job.data.get("documentId"), job.attemptsMade, type(error).__name__,
        )


async def _consume(worker: Worker) -> None:
    # BullMQ's run() gives up for good if Redis stays away while it starts.
    while not worker.closing:
        try:
            await worker.run()
        except Exception as error:
            logger.warning("Queue consumer stopped (%s); restarting.", type(error).__name__)
            await asyncio.sleep(RESTART_SECONDS)


async def start() -> None:
    global _worker, _sweeper, _consumer
    settings = get_settings()
    # One job at a time per process: PDFium is not thread-safe. Add processes to scale.
    _worker = Worker(QUEUE, handle, {
        "connection": settings.redis_url,
        "prefix": settings.queue_prefix,
        "concurrency": 1,
        "lockDuration": LOCK_MS,
        "autorun": False,
    })
    _worker.on("failed", _log_failed)
    _worker.on("stalled", lambda job_id: logger.warning("Ingestion job stalled id=%s", job_id))
    _worker.on("error", lambda error: logger.warning("Queue error: %s", type(error).__name__))
    _consumer = asyncio.create_task(_consume(_worker))
    _sweeper = asyncio.create_task(_sweep_forever())


async def stop() -> None:
    global _worker, _sweeper, _consumer
    if _sweeper:
        _sweeper.cancel()
        await asyncio.gather(_sweeper, return_exceptions=True)
        _sweeper = None
    if _worker:
        closing = asyncio.create_task(_worker.close())
        done, _ = await asyncio.wait({closing}, timeout=SHUTDOWN_SECONDS)
        if not done:  # the job's lock expires and the queue hands it out again
            await _worker.close(force=True)
        _worker = None
    if _consumer:
        _consumer.cancel()  # it may be waiting to restart
        await asyncio.gather(_consumer, return_exceptions=True)
        _consumer = None
