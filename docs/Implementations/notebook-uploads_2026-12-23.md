# Notebook pages and local uploads

Phase 1 adds subject notebooks and private file uploads to TILA's React dashboard. The implementation is in the working tree on the `Notebook` branch. It uses the existing FastAPI Users session, Motor repositories backed by hosted MongoDB Atlas, and local disk for original files. [Task history](../brain/task-history/notebook-uploads.md)

## Student flow

1. Use My Notebooks or New Notebook in the dashboard sidebar. The create form opens the new notebook at `/dashboard/notebooks/:notebookId`. The dashboard's recent notebooks use the same live notebook list.
2. Choose one or more PDFs, UTF-8 TXT files, JPEGs, PNGs, or WebP images. Each file shows its own progress or error. The default maximum size is 20 MiB per file. Counts come from the persisted document records.
3. Download an original from the notebook page. The API checks ownership of both the notebook and document on every request. Direct links also require an authenticated session.

The [React notebook API](../../Web/src/app/features/notebook/notebook-api.ts) calls the [notebook routes](../../API/app/api/v1/notebooks.py) and [document routes](../../API/app/api/v1/documents.py). The [document service](../../API/app/services/document_service.py) checks the extension, size, and file signature or text encoding before passing the original to [local storage](../../API/app/storage/local.py). The file is stored under a generated storage key, and the metadata is written to Atlas with status `UPLOADED`.

The original file directory and size limit are configurable in [API settings](../config.md). The original directory is outside the web root and excluded from Git. Use the storage key to locate each original, so a future object storage adapter can preserve document IDs and links. OCR, indexing, and Tutor retrieval begin in later phases.

## Verification

- `npm test` passed with 14 API tests and three web tests. The React type check and production build passed. Ruff passed for changed backend files. The repository-wide lint command still reports existing gateway and gateway-test lint errors.
- A live Atlas API run with two disposable accounts verified creation, owner-scoped lists, cookie and CSRF enforcement, uploads, size and type errors, accurate counts, byte-for-byte downloads, and denial of another user's notebook and direct file URLs.
- A browser run created a notebook from the sidebar using the keyboard, uploaded a PDF and PNG, and rejected a bad PDF. Refresh preserved the count and downloads. The dashboard linked to the new notebook. The detail page fit 1200px and 390px viewports without horizontal overflow, and the upload action was keyboard focusable.
- The temporary verification accounts, notebooks, and original files were removed after the checks.

## Next phase

Build the ingestion worker against the same document records. Read each original by its storage key, extract text or run OCR as appropriate, preserve page locations, and mark a document ready once Atlas can retrieve its chunks.
