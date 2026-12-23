# Gaps and risks

## Active

- **One database per machine for ingestion:** originals are on local disk, so a worker sharing an Atlas database with another machine claims files it cannot see and marks them `FAILED`.
- **Redis is required for ingestion:** without it uploads stay `UPLOADED`. The queue has no admin view or failure alerts.
- **OCR not chosen:** scanned and handwritten pages stay unread until `scripts/compare_ocr.py` is run on real samples. Handwriting saved as vector ink, with no image on the page, and sideways photos without an EXIF tag are not handled.
- **Worker supervision:** nothing restarts a crashed worker, and a hung job has no time limit.
- **Text beside images:** on a page with 200 or more characters, writing inside images is skipped without notice.
- **Notebook editing:** notebooks cannot be renamed or deleted.
- **Duplicate LLM stack:** `app/ai/gateway` is canonical, but empty/legacy `app/ai/llm/*` and `app/factories/llm_factory.py` still exist. Do not extend them. Cleanup requires a separate approved task (no deletes in this restructuring).
- **Empty scaffolds:** ~127 empty `.py` files under `API/app`. Frontend feature folders are mostly `.gitkeep`. Agents must treat them as placeholders, not finished APIs.
- **Config split:** Gateway still loads `.env` in `app/ai/gateway/config.py`. Target is `app/core/config.py` (pydantic-settings) for all settings.
- **docker-compose / Dockerfile:** Files exist but are empty — no Mongo/API container path yet.
- **Mongo partially wired:** Beanie init + FastAPI Users `users` / `accessTokens` via `MONGODB_URI`. Other Motor repositories remain empty; docker-compose Mongo path still missing.
- **Access token storage:** FastAPI Users Beanie adapter stores opaque session tokens (not hashes). Accept for MVP; revisit if threat model requires hashed tokens.
- **Auth gaps:** no forgot/reset password, no email verification, no multi-device session UI.
- **Workspace Cursor root:** Prefer opening `TILA/` as the Cursor folder, or symlink `TILA_Workspace/.cursor → TILA/.cursor`, so commands/rules load. If the workspace root stays `TILA_Workspace`, create/maintain that symlink.
- **Python version:** Pin is 3.12 (`.python-version`). Host may have 3.14; RAG libs often lack 3.14 wheels.
- **Alembic present:** `alembic.ini` exists while SoR is Mongo — clarify or remove in a later cleanup.

## Closed

- **Frontend test runner.** `npm run test:web` now runs the React auth API tests through Node’s test runner. All three passed during the [Turbo dev runner handoff](task-history/turbo-dev-terminal.md).
