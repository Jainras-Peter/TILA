# Ingestion Queue (Redis + BullMQ) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the polling loop with a BullMQ queue and a worker that can run as its own process.

**Architecture:** MongoDB stays the source of truth for a document's status. BullMQ only delivers work: the job says which document, the worker claims it in Mongo and runs the unchanged `ingestion_service.process`. A sweep re-enqueues anything the queue lost.

**Tech Stack:** `bullmq>=3.8,<4` (Python), Redis 6.2+, FastAPI, Motor.

**Spec:** [plan.md](plan.md), Phase 2 ("restart-safe ingestion worker").

**Status:** built.

## Taken from AtlasAI (`@atlas/jobs`)

| AtlasAI | TILA |
|---|---|
| Job contract: `<domain>.<verb>`, payload, attempts, backoff | `document.ingest` on queue `ingest`, 3 attempts, exponential backoff from 5 s |
| Process roles `ALL`, `API`, `WORKER` | `JOB_ROLE`, same three values, default `ALL` |
| Dedupe key per subject | deduplication id = `documentId` |
| Permanent and expected codes end without retry | `UnprocessableDocument` marks `FAILED` and the job completes |
| 30 s worker lock, stalled jobs return to the queue | same |
| Keep completed 1 h (max 1000), failed 7 days | same |
| Producer fails fast when Redis is down | 2 s limit on enqueue; the upload still succeeds |
| Graceful shutdown with a deadline | close, then force after 25 s |

Not taken: the job registry, admin queue screens, schedules, per-tenant skips and alerts. TILA has one job.

## Global Constraints

- `api → controllers → services → repositories`. Only repositories touch Mongo. Services may enqueue.
- Job payload is `{userId, documentId, notebookId}`, nothing else. No file content in Redis.
- Settings only through `app/core/config.py`: `REDIS_URL` (default `redis://localhost:6379/1`), `JOB_ROLE` (default `ALL`).
- Queue prefix `tila:{MONGODB_DB_NAME}`, so a temporary database never shares jobs with the real one.
- Redis is shared with other projects: never `FLUSHDB`, `FLUSHALL` or `obliterate` outside a temporary prefix. `maxmemory-policy` must be `noeviction`.
- One job at a time per worker process (PDFium is not thread-safe). Scale by adding processes.
- The worker must see the same upload folder as the API.

## Review Focus

1. Redis is down during an upload: the upload succeeds and is processed later (Task 4).
2. A job is delivered twice: the older run stops and never deletes the newer run's chunks (Task 2).
3. A file that crashes the worker every time ends `FAILED`, not looping through the sweep (Task 2).
4. Retry clicked just after a failure: the file is not left `UPLOADED` for ever (Task 4).
5. The worker is stopped mid-file: the file is picked up again (Task 5).

## Files (under `API/`)

| File | Responsibility |
|---|---|
| `app/workers/queue.py` | the job contract and `enqueue_ingest` |
| `app/workers/document_worker.py` | BullMQ worker, sweep, start and stop (replaces the loop) |
| `app/worker.py` | entry point for a standalone worker |
| `app/repositories/document_repository.py` | claim one named document |
| `app/services/ingestion_service.py` | ownership check without leases |

---

### Task 1: Queue contract

**Files:** Create `app/workers/queue.py`, `tests/test_queue.py`. Modify `app/core/config.py`, `.env.example`, `pyproject.toml`.

**Produces:**
- `Settings.redis_url: str`, `Settings.job_role: Literal["ALL", "API", "WORKER"]`, `Settings.queue_prefix -> str`
- `QUEUE = "ingest"`, `JOB = "document.ingest"`
- `JOB_OPTIONS`: `attempts` 3, `backoff` exponential 5000 ms, `removeOnComplete` `{age: 3600, count: 1000}`, `removeOnFail` `{age: 604800}`
- `async enqueue_ingest(document: dict) -> bool` (`False` when Redis is unreachable; never raises for that)

- [ ] Install: add `bullmq>=3.8,<4`, run `venv/bin/pip install -e '.[dev]'`.
- [ ] Write failing tests with a fake `Queue`: payload is exactly the three ids; options include `deduplication == {"id": documentId}`; a connection error returns `False`; a hang longer than 2 s returns `False`.
- [ ] Add a test against local Redis, skipped when it is not reachable, on a random prefix it removes afterwards: enqueue twice gives one waiting job; after a worker completes it, enqueue adds a new one; the same after a final failure.
- [ ] Run `venv/bin/pytest tests/test_queue.py`. Expected: FAIL.
- [ ] Implement. One lazily created `Queue`, closed on shutdown. Wrap `add` in `asyncio.wait_for(..., 2)`.
- [ ] Run. Expected: PASS. **If the real-Redis test shows the dedupe id is not released, stop:** replace deduplication with a `getJob` check before adding, and record why.

### Task 2: Claim by id, ownership instead of leases

**Files:** Modify `app/repositories/document_repository.py`, `app/services/ingestion_service.py`, `tests/test_ingestion.py`.

**Produces:**
- `claim(user_id: str, document_id: str) -> dict | None`: matches status `UPLOADED` or `PROCESSING`; sets `PROCESSING` and a new `claimId`; `$inc attempts`.
- `still_claimed(document_id: str, claim_id: str) -> bool` (replaces `renew`)
- `list_pending() -> list[dict]`: status `UPLOADED` or `PROCESSING`, all users (system sweep, ids only)
- Removed: `claim_next`, `LEASE`, `leaseUntil`

`attempts` in Mongo stays the only give-up count (3), so the existing `process` rules hold even when the sweep re-enqueues a job.

- [ ] Write failing tests:
  - an unexpected error before the third attempt **raises** (so BullMQ retries) and leaves the status alone;
  - on the third, `FAILED` and no raise; `attempts > 3` fails before extraction;
  - a lost claim while the row still exists deletes **no** chunks;
  - a lost claim because the row is gone deletes them.
- [ ] Run. Expected: FAIL. Implement; delete chunks on lost claim only when `find_owned` returns nothing. Run. Expected: PASS.

### Task 3: Worker and process roles

**Files:** Rewrite `app/workers/document_worker.py`. Create `app/worker.py`, `tests/test_document_worker.py`. Modify `app/main.py`.

**Consumes:** `queue.py`, `claim`, `process`.

**Produces:** `async handle(job, token) -> None`, `async start() -> None`, `async stop() -> None`, `python -m app.worker`.

- [ ] Write failing tests: `handle` claims with the payload's ids and processes; a deleted or already finished document (claim returns `None`) completes without processing; `lifespan` starts workers for `ALL` and not for `API`.
- [ ] Run. Expected: FAIL.
- [ ] Implement. `Worker(QUEUE, handle, {connection, prefix, concurrency: 1, lockDuration: 30000})`; log `failed` and `stalled` events with `documentId` and attempt. `stop` awaits `close()` for 25 s, then `close(force=True)`. `app/worker.py` connects Mongo, ensures indexes, starts, waits for SIGINT or SIGTERM, stops; it refuses `JOB_ROLE=API`.
- [ ] Run. Expected: PASS.

### Task 4: Producers and sweep

**Files:** Modify `app/services/document_service.py`, `app/workers/document_worker.py`, `tests/test_document_service.py`, `tests/test_document_worker.py`.

**Produces:** `async sweep() -> int`: enqueues every `list_pending()` row; `start()` runs it at once and then every 60 s.

- [ ] Write failing tests: upload and retry each call `enqueue_ingest` once after the row is saved; a `False` result does not fail the request; `sweep` enqueues pending rows and survives a repository error.
- [ ] Run. Expected: FAIL. Implement. Run `venv/bin/pytest`. Expected: PASS.

Delete needs no queue call: the claim finds nothing. Existing `UPLOADED` documents are picked up by the first sweep.

### Task 5: Dev runner, live check, docs

**Files:** Modify `package.json`, `turbo.json`, `scripts/dev-preflight.mjs`, `scripts/verify_ingestion.py`, `docs/jobs.md`, `config.md`, `architecture.md`, `brain/gaps.md`, `brain/roadmap.md`. Create `docs/brain/decisions/ADR-0006-bullmq-ingestion-queue.md`.

- [ ] `npm run dev` runs three tasks: `dev:api` with `JOB_ROLE=API`, `dev:worker` with `JOB_ROLE=WORKER` as `venv/bin/watchfiles 'venv/bin/python -m app.worker' app`, and `dev:web`. Preflight warns when Redis does not answer.
- [ ] Extend `verify_ingestion.py` to go through the queue on its temporary database and prefix: upload reaches `READY`; with Redis pointed at a closed port the upload succeeds and a sweep later processes it; killing a worker subprocess mid-job ends `READY` with no duplicate chunks. It removes its own keys and database.
- [ ] Run `npm test`, then the script. Expected: all pass. Browser check: upload, status, retry, delete.
- [ ] Update the docs, including how to run `WORKER` alone and that Redis must be running (`brew services start redis`).

## Before starting

- Commit Phase 1 and Phase 2 first, so the queue change can be reviewed and undone on its own.
- Restart `npm run dev` after Task 5.
