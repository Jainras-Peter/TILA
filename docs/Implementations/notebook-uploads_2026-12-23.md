# Notebook uploads and ingestion

Students create a subject notebook, upload notes, and TILA turns readable text into searchable passages with page numbers. [Task history](../brain/task-history/notebook-uploads.md) · [Plan](../stories/notebook-uploads/plan.md) · [Continuation notes](../stories/notebook-uploads/HANDOFF.md)

## Scope and status

Branch `Notebook`.

| Part | Status | Commit |
|---|---|---|
| Phase 0: Atlas Vector Search probe | passed | `63defae` |
| Phase 1: notebooks and uploads | done | `63defae` |
| Phase 2: extraction, chunks, embeddings, retry, delete | done except OCR | `0297c01` |
| BullMQ queue and separate worker | done | `32fb8b8` |
| Phase 3 (Tutor), Phase 4 (Quiz, Summary) | not started | |

## Technologies

| Tool | Role |
|---|---|
| FastAPI, FastAPI Users | API and cookie sessions |
| MongoDB Atlas (Motor) | Notebooks, documents, `documentChunks` |
| Atlas Vector Search | Index `documentChunksVector` over passage embeddings |
| Local disk | Private original files |
| pypdf, pypdfium2, Pillow | Read PDF text, render pages, prepare images |
| sentence-transformers, `bge-small-en-v1.5` | Local 384-dimension embeddings |
| BullMQ on Redis | `document.ingest` jobs |
| React, TypeScript | Notebook pages |

## End-to-end flow

1. **Upload.** [`documents.py`](../../API/app/api/v1/documents.py) → `document_service.upload` ([service](../../API/app/services/document_service.py)) checks ownership, extension, size and signature, stores the original under a generated key ([`LocalStorage`](../../API/app/storage/local.py)), saves the row as `UPLOADED` and calls `enqueue_ingest` ([queue](../../API/app/workers/queue.py)).
2. **Deliver.** [`document_worker.handle`](../../API/app/workers/document_worker.py) calls `document_repository.claim`, which sets `PROCESSING` and a new `claimId`. A 60 s `sweep` re-queues unfinished rows.
3. **Extract.** `extract_pages` ([pipeline](../../API/app/document_processing/pipeline.py)) reads page text. A page with under 20 characters, or under 200 plus an image, goes to `ocr_page`, which currently raises `OcrUnavailable`.
4. **Index.** [`ingestion_service.process`](../../API/app/services/ingestion_service.py) runs `chunk_pages` (1,200 characters, 200 overlap, never across pages), `embed_documents`, then `replace_for_document`. Status becomes `READY` or `FAILED`.
5. **Show.** The [notebook page](../../Web/src/app/features/notebook/pages/notebook-detail/NotebookDetailPage.tsx) polls while files are pending, shows failure reasons and unread pages, and offers Retry and Delete.

Example: a three-page PDF whose page 2 is a blank scan ends `READY`, with chunks from pages 1 and 3 and `unreadablePages: [2]`.

## Decisions

- Originals on disk, text and embeddings in Atlas. [ADR-0005](../brain/decisions/ADR-0005-atlas-vector-search-local-embeddings.md).
- BullMQ replaced the in-process polling loop of the first Phase 2 build, following AtlasAI's job design. [ADR-0006](../brain/decisions/ADR-0006-bullmq-ingestion-queue.md).
- MongoDB stays the source of truth; three claims per document, counted in `attempts`.
- The user chose to commit Phase 1 and 2 before the queue work.
- **Open:** OCR engine (Gemini or Tesseract). Choosing Gemini sends page images to Google.
- **Assumption:** notes are mainly English.

## Verification

Run on 2026-12-23:

- `npm test`: 69 API tests and 3 web tests passed. Web type check and production build passed.
- `npm run lint`: 123 errors. The baseline had the same count, all in gateway code and its tests.
- `python -m scripts.verify_ingestion` (temporary database and queue prefix): passed twice in a row, covering Redis down on upload, a killed worker, retry, owner-only search and delete.
- A worker started with Redis down for seven minutes consumed jobs once Redis returned.
- Browser, at desktop and 375 px widths, on the Phase 2 build before the queue: upload, status updates, retry, delete. The web app has not changed since.
- Phase 1 was also checked in the browser and with two Atlas accounts.
- Two independent reviews; their Critical and Important findings were fixed, or documented below.
- `/TestCode` was not run. `scripts/compare_ocr.py` has never been run.

## Known gaps and next steps

1. Restart `npm run dev` to get the separate `dev:worker` task.
2. Put 6 to 10 samples in `API/data/ocr-samples/`, run `python -m scripts.compare_ocr data/ocr-samples` from `API/`, pick an engine and implement `ocr_page`.
3. Phase 3: scoped retrieval and Tutor with page citations. Keep only chunks whose document is `READY`.

Limits are listed in [gaps](../brain/gaps.md).
