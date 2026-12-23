from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest

from app import main
from app.workers import document_worker as worker

JOB = SimpleNamespace(data={"userId": "owner", "documentId": "doc", "notebookId": "physics"})


@pytest.fixture
def fakes(monkeypatch):
    fake = SimpleNamespace(claim=AsyncMock(return_value={"_id": "doc"}), process=AsyncMock())
    monkeypatch.setattr(worker.document_repository, "claim", fake.claim)
    monkeypatch.setattr(worker.ingestion_service, "process", fake.process)
    return fake


async def test_handle_claims_the_named_document_and_processes_it(fakes):
    await worker.handle(JOB, "token")
    fakes.claim.assert_awaited_once_with("owner", "doc")
    fakes.process.assert_awaited_once_with({"_id": "doc"})


async def test_a_deleted_or_finished_document_just_completes(fakes):
    fakes.claim.return_value = None
    await worker.handle(JOB, "token")
    fakes.process.assert_not_awaited()


async def test_sweep_queues_every_pending_document(monkeypatch):
    rows = [{"_id": "a"}, {"_id": "b"}]
    enqueue = AsyncMock(return_value=True)
    monkeypatch.setattr(worker.document_repository, "list_pending", AsyncMock(return_value=rows))
    monkeypatch.setattr(worker, "enqueue_ingest", enqueue)
    assert await worker.sweep() == 2
    assert [call.args[0] for call in enqueue.await_args_list] == rows


@pytest.mark.parametrize(("role", "starts"), [("ALL", 1), ("API", 0)])
async def test_api_role_runs_no_worker(monkeypatch, role, starts):
    for target, name in [
        (main, "connect_to_mongo"), (main, "close_mongo_connection"), (main, "close_queue"),
        (main.notebook_repository, "ensure_indexes"),
        (main.document_repository, "ensure_indexes"),
        (main.chunk_repository, "ensure_indexes"),
        (main.document_worker, "stop"),
    ]:
        monkeypatch.setattr(target, name, AsyncMock())
    start = AsyncMock()
    monkeypatch.setattr(main.document_worker, "start", start)
    monkeypatch.setattr(main, "settings", MagicMock(job_role=role))

    async with main.lifespan(main.app):
        pass

    assert start.await_count == starts


async def test_consuming_restarts_after_a_redis_outage(monkeypatch):
    class FlakyWorker:
        closing = False
        runs = 0

        async def run(self):
            self.runs += 1
            if self.runs == 1:
                raise ConnectionError("Redis is down")
            self.closing = True

    monkeypatch.setattr(worker, "RESTART_SECONDS", 0)
    flaky = FlakyWorker()
    await worker._consume(flaky)
    assert flaky.runs == 2
