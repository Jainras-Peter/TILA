# Notebooks, uploads and cited Tutor answers

Students create a notebook for a subject, upload their notes, and get explanations that cite their material. Delivered in phases so each step can be checked before the next starts. [Task history](../../brain/task-history/notebook-uploads.md)

## In scope

- Store original files on private local disk for the first version. Use stable storage keys so a later move to object storage preserves document IDs and citations.
- Use hosted MongoDB Atlas for notebook and document metadata, extracted passages and embeddings. Store text and embeddings together in `documentChunks` and use MongoDB Vector Search. Originals stay on local disk; readable text extracted from them is stored in Atlas.
- Share upload and retrieval across Tutor, Quiz and Summary. Each feature uses the evidence it needs.

## Phases

| Phase | Scope | Status |
|-------|-------|--------|
| 0 | Verify Atlas Vector Search | passed |
| 1 | Notebooks and uploads | passed |
| 2 | Ingestion worker | next |
| 3 | Retrieval and Tutor | pending |
| 4 | Quiz and Summary | pending |

### Phase 0: verify Vector Search

Verify Vector Search on a hosted Atlas development database with synthetic data. Confirm TILA can connect and authenticate. Create one index on the embedding field with `userId` and `notebookId` filters. Wait for the index and sample chunks to become searchable, then verify the expected passage is returned and passages from another user or notebook are excluded. Record the result before starting notebook uploads.

**Result: passed.** TILA authenticated to hosted Atlas and initialized the separate `tila` database with `users` and `accessTokens`. A live probe created a temporary index, waited for all four synthetic passages to become searchable, verified the expected ranking and both filters, then removed its temporary collection. Probe script: [verify_atlas_vector_search.py](../../../API/scripts/verify_atlas_vector_search.py).

### Phase 1: notebooks and uploads

The complete notebook and upload flow in the React dashboard and FastAPI. Students create a subject notebook, open its page, upload files, and view or download the originals.

- **My Notebooks:** sidebar My Notebooks and New Notebook actions in the protected dashboard. List the signed-in student's notebooks with subject title and live file count, a clear empty state, and a create form with a required subject name. Open the new notebook on success. Link recent notebooks from the dashboard.
- **Notebook detail:** subject title, link back, file count and an Upload files action. Accept text PDFs, TXT, scanned PDFs and photos of handwritten notes. List each file with name, status and an open or download action. Show upload progress and file-specific errors. Status is Uploaded once the original is saved; a note is not available to Tutor until Phase 2 indexes it.

**Acceptance:** a signed-in student creates Physics, uploads a PDF and a handwritten image, refreshes, sees both files and the correct count, and reopens the originals. A second user cannot open the notebook or either file, including by direct link. Invalid or oversized files show an actionable error and do not change the count. Keyboard access, readable labels, desktop and mobile layout.

**Result: passed.** See the [implementation report](../../Implementations/notebook-uploads_2026-12-23.md).

### Phase 2: ingestion worker

Build a restart-safe ingestion worker. Extract text directly when a page has readable text and use OCR for scanned or handwritten pages. Test with representative student notes before choosing the OCR engine. Preserve page locations, index readable passages, and flag unreadable pages in the notebook. If no usable text can be extracted, mark the upload as failed and explain what the student can retry. Retries create no duplicate chunks and deleted notes are excluded from search.

### Phase 3: retrieval and Tutor

Add shared notebook-scoped retrieval and a Tutor answer with page citations through the existing LLM gateway. An unsupported answer says the notes lack evidence.

### Phase 4: Quiz and Summary

Add Quiz and Summary on shared retrieval. Use section coverage for summaries and check that each output links to its sources.

## Deferred

Move original files to object storage when available. Keep document IDs and citations stable.

## Phase 2 breakdown (proposed, not approved)

Detailed tasks: [implementation plan](phase2-plan.md).

1. **Data:** `documentChunks` holds `userId`, `notebookId`, `documentId`, page number, chunk index, text and embedding. [Collections](../../collections/README.md) currently lists only a text preview and no `userId`.
2. **Worker:** `document.ingest` per [jobs.md](../../jobs.md), in-process. It claims `UPLOADED` documents and picks up stuck `PROCESSING` ones on restart, so existing uploads are processed too.
3. **Extraction:** direct text where a page has it, OCR elsewhere. Record unreadable pages. No usable text means `FAILED` with a retry message.
4. **Indexing:** chunk by page, embed, create the vector index with `userId` and `notebookId` filters. A retry replaces a document's chunks.
5. **UI:** status, unreadable pages, failure message and retry action on the notebook page.

### Gaps in the current code

- There is no document delete. The plan needs deleted notes excluded from search, so Phase 2 should add delete (chunks and original included).
- The LLM gateway accepts text only. OCR by vision model would need image input added to it.

### Open decisions

- **OCR engine:** test on sample typed PDFs, scans and handwritten photos (nothing private).
- **Embedding model:** fixes the vector index size. Suggested: a local `sentence-transformers` model, so notes are not sent to another provider, at the cost of a heavier install.
