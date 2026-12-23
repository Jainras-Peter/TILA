import asyncio
import logging

from app.repositories import document_repository
from app.services import ingestion_service

logger = logging.getLogger(__name__)
IDLE_SECONDS = 2


async def run() -> None:
    while True:
        try:
            document = await document_repository.claim_next()
            if document:
                await ingestion_service.process(document)
                continue
        except Exception:
            logger.exception("Document worker error")
        await asyncio.sleep(IDLE_SECONDS)
