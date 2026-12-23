# Jobs / background workers

Document ingestion and embedding are expensive. Architecture supports workers under `app/workers/`.

## Planned flow

```text
Upload document
  → Create document record (status UPLOADED)
  → Enqueue job
  → Worker: extract → chunk → embed → vector store
  → Update document status READY or FAILED
```

## Current worker

Jobs run on BullMQ over Redis ([ADR-0006](brain/decisions/ADR-0006-bullmq-ingestion-queue.md)). MongoDB holds each document's status; a job only names the document.

| Piece | Where |
|------|-------|
| Contract and producer (`document.ingest`, queue `ingest`) | `app/workers/queue.py` |
| Worker and 60 s sweep of unfinished documents | `app/workers/document_worker.py` |
| Standalone entry point | `python -m app.worker` |

`JOB_ROLE` is `ALL` (API and worker in one process), `API` or `WORKER`. `npm run dev` runs the API and the worker as separate tasks. Redis must be running (`brew services start redis`); uploads made while it is down are queued by the next sweep. A file gets three attempts. A killed worker's job returns to the queue within about a minute.

Each worker process handles one file at a time and must see the API's upload folder. Where it is deployed, run it under a supervisor that restarts it on exit. The dev task only restarts on a code change, so after a crash restart `npm run dev`. To check the flow against real services: `cd API && venv/bin/python -m scripts.verify_ingestion`.

## Contract

| Item | Rule |
|------|------|
| Job name | `<domain>.<verb>` e.g. `document.ingest` |
| Payload | Include `userId`, `documentId`, `notebookId` |
| Idempotency | Safe to retry; status transitions must not double-embed blindly |
| Location | Single-domain handlers in `app/workers/`; orchestration stays in services |
| Observability | Structured logs with `documentId` and attempt |

Do not run long ingestion inside a request handler beyond enqueue + acknowledge.
