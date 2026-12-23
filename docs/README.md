# TILA docs

Canonical documentation for agents and humans. Read [AGENTS.md](../AGENTS.md) first.

| Doc | When to read |
|-----|----------------|
| [vision.md](vision.md) | Product purpose and hard boundaries |
| [architecture.md](architecture.md) | System shape: React + FastAPI + Mongo + RAG |
| [backend.md](backend.md) | Layering and "add an endpoint" recipe |
| [frontend.md](frontend.md) | React structure and "add a feature" recipe |
| [persistence.md](persistence.md) | Mongo naming, repositories, ownership |
| [collections/README.md](collections/README.md) | Collection fields and indexes |
| [ai.md](ai.md) | LLM gateway, RAG, document processing |
| [errors.md](errors.md) | Error envelope and exception classes |
| [config.md](config.md) | Environment → settings |
| [jobs.md](jobs.md) | Background workers / ingestion |
| [design.md](design.md) | UI tokens and component roles |
| [brain/README.md](brain/README.md) | How agents remember prior work |

## Handoff and reference

Open the `TILA` checkout in your client so it can discover the repository's commands and skills.

| Client | Record a handoff | Read prior work and plan |
|--------|------------------|--------------------------|
| Cursor | `/handoff [task-slug]` | `/refer-doc [task-slug] [next task]` |
| Claude Code | `/handoff [task-slug]` | `/refer-doc [task-slug] [next task]` |
| Codex | `$handoff [task-slug]` | `$refer-doc [task-slug] [next task]` |

All three clients follow the same [handoff](../.agents/skills/handoff/SKILL.md) and [reference](../.agents/skills/refer-doc/SKILL.md) instructions. Handoff saves the implementation report in `Implementations/<task-slug>_<YYYY-MM-DD>.md` and links it from `brain/task-history/<task-slug>.md`. Run the reference command without a slug for a project-wide summary. Include a slug and a next task to get a focused plan.

Source archives (moved, not deleted): [archive/TILA.knowledge.md](archive/TILA.knowledge.md), [archive/TILA.Architecture.md](archive/TILA.Architecture.md).
