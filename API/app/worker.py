"""Standalone worker: JOB_ROLE=WORKER python -m app.worker"""

import asyncio
import logging
import signal

from app.core.config import get_settings
from app.core.database import close_mongo_connection, connect_to_mongo
from app.repositories import chunk_repository, document_repository
from app.workers import document_worker
from app.workers.queue import close_queue


async def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
    if get_settings().job_role == "API":
        raise SystemExit("JOB_ROLE=API runs no worker. Use WORKER or ALL.")
    stopping = asyncio.Event()
    loop = asyncio.get_running_loop()
    for name in (signal.SIGINT, signal.SIGTERM):
        loop.add_signal_handler(name, stopping.set)
    await connect_to_mongo()
    try:
        await document_repository.ensure_indexes()
        await chunk_repository.ensure_indexes()
        await document_worker.start()
        logging.getLogger(__name__).info("Worker started.")
        await stopping.wait()
    finally:
        await document_worker.stop()
        await close_queue()
        await close_mongo_connection()


if __name__ == "__main__":
    asyncio.run(main())
