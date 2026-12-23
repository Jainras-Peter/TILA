# Coding guidelines

- Prefer existing project patterns over generic industry patterns.
- Backend layering: router → controller → service → repository.
- Controllers have no business logic; services do not import FastAPI for domain work.
- LLM: `app/ai/gateway` only. Do not extend `app/ai/llm/*`.
- Config via `app/core/config.py` / `.env` — no scattered `os.getenv`.
- Errors: typed exceptions + envelope (`docs/errors.md`).
- Frontend: React function components and HTTP through the shared API client.
- Subscriptions: `takeUntilDestroyed`.
- Tests: pytest (backend), follow existing test layout under `tests/`.
- Lint: `ruff` for Python; `tsc --noEmit` for React.
- Feature workflow: StartTask → MakePlan → approve → ImplementPlan → ReviewCode → TestCode → Handoff.
