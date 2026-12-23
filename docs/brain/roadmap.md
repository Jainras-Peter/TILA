# Roadmap

Status values: `not-started` | `in-progress` | `partial` | `done`

| Phase | Name | Status | Notes |
|-------|------|--------|-------|
| 1 | Foundation (folder structure, config, API shell) | `partial` | Scaffold exists; LLM gateway implemented; many empty placeholders; Atlas-style agent docs added |
| 2 | Authentication | `partial` | React registration, sign-in, session restoration, protected dashboard, and sign-out via FastAPI Users and MongoDB. Password recovery and verification remain open. [Current implementation](../Implementations/authentication_2026-12-23.md) |
| 3 | Notebook CRUD | `partial` | Students can create, list, and open notebooks. |
| 4 | Documents upload/storage | `done` | Notebook pages upload, list, and download private local originals. [Phase 1 implementation](../Implementations/notebook-uploads_2026-12-23.md) |
| 5 | Document processing | `partial` | Text PDFs and TXT are chunked, embedded and searchable. OCR engine not chosen. Runs on a BullMQ worker. [Plan](../stories/notebook-uploads/phase2-plan.md), [queue plan](../stories/notebook-uploads/queue-plan.md) |
| 6 | RAG | `not-started` | |
| 7 | AI Chat | `not-started` | Gateway ready as LLM door |
| 8 | Learning features (summary/quiz) | `not-started` | |
| 9 | Agentic AI | `not-started` | |

## Recent

- 2026-12-23: Added an AtlasAI-style terminal for API and Web logs ([task history](task-history/turbo-dev-terminal.md)).
- 2026-12-23: React frontend rewrite for the landing page, auth, and dashboard.
- 2026-11-15: Auth MVP — FastAPI Users Cookie + DatabaseStrategy, Angular login/register/dashboard (`auth-login`).
- 2026-11-15: Agent architecture + `npm run dev` runner (`agent-architecture` task).
