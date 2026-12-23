# Roadmap

Status values: `not-started` | `in-progress` | `partial` | `done`

| Phase | Name | Status | Notes |
|-------|------|--------|-------|
| 1 | Foundation (folder structure, config, API shell) | `partial` | Scaffold exists; LLM gateway implemented; many empty placeholders; Atlas-style agent docs added |
| 2 | Authentication | `partial` | FastAPI Users cookie + DB sessions; login/register + dashboard shell; no reset/verify yet |
| 3 | Notebook CRUD | `not-started` | |
| 4 | Documents upload/storage | `not-started` | |
| 5 | Document processing | `not-started` | |
| 6 | RAG | `not-started` | |
| 7 | AI Chat | `not-started` | Gateway ready as LLM door |
| 8 | Learning features (summary/quiz) | `not-started` | |
| 9 | Agentic AI | `not-started` | |

## Recent

- 2026-12-23: Added an AtlasAI-style terminal for API and Web logs ([task history](task-history/turbo-dev-terminal.md)).
- 2026-12-23: React frontend rewrite for the landing page, auth, and dashboard.
- 2026-11-15: Auth MVP — FastAPI Users Cookie + DatabaseStrategy, Angular login/register/dashboard (`auth-login`).
- 2026-11-15: Agent architecture + `npm run dev` runner (`agent-architecture` task).
