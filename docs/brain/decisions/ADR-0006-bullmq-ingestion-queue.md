# ADR-0006: BullMQ for ingestion jobs

**Date:** 2026-12-23
**Status:** accepted

## Context

Ingestion ran as a polling loop inside the API process, so API reloads interrupted files and it could not scale apart from the API.

## Decision

Use BullMQ (Python) on Redis, following AtlasAI's job design: a named contract, `ALL` / `API` / `WORKER` roles, retries with backoff and deduplication. MongoDB stays the source of truth.

## Rejected

- ARQ: in maintenance-only mode.
- Celery: built for synchronous code; the pipeline is async.

## Consequences

Redis is required to process uploads. A sweep re-queues anything Redis missed or lost.
