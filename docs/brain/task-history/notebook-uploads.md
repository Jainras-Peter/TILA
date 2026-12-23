---
slug: notebook-uploads
status: partial
started-at: 2026-12-23
last-phase: phase-2
product: TILA
branches: [Notebook]
---

## Goal

Let students create a subject notebook, upload notes, and download their original files through the authenticated dashboard.

## Notes

### 2026-12-23 — Phase 1 implemented

- Added real notebook navigation, list, create form, and detail page. The dashboard shows live recent notebooks.
- Used hosted Atlas for metadata and private local disk for originals. The API derives file counts from document records and scopes notebook and download requests to the signed-in owner.
- Verified the workflow against Atlas and in a browser at desktop and mobile widths. Existing gateway lint remains outside this phase.
- Next is Phase 2 ingestion and OCR. See the [implementation report](../../Implementations/notebook-uploads_2026-12-23.md).
- The multi-phase plan and proposed Phase 2 breakdown are in the [story plan](../../stories/notebook-uploads/plan.md).

### 2026-12-23 — Phase 2 built except OCR, queue added

- Uploads are extracted, chunked, embedded and searchable, with retry and delete. Phase 1 committed as `63defae`, Phase 2 as `0297c01`; the BullMQ worker is uncommitted.
- Correction: in-process polling loop → BullMQ on Redis with `ALL` / `API` / `WORKER` roles. The user asked for a proper queued background worker, with AtlasAI as the reference.
- Verified: 69 API and 3 web tests, web type check and build, live Atlas and Redis script. `/TestCode` not run.
- Next: commit the queue change, restart `npm run dev`, choose OCR from real samples, then Phase 3.
- [Implementation report](../../Implementations/notebook-uploads_2026-12-23.md) and [continuation notes](../../stories/notebook-uploads/HANDOFF.md).

### 2026-12-23 — Queue committed

- The BullMQ worker is committed as `32fb8b8`. Next: restart `npm run dev`, choose OCR from real samples, then Phase 3.
