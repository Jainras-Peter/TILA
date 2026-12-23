# Continuation notes

Report: [notebook uploads](../../Implementations/notebook-uploads_2026-12-23.md). Plans: [product](plan.md), [Phase 2](phase2-plan.md), [queue](queue-plan.md). `phase2-plan.md` describes the lease-based loop that `queue-plan.md` replaced.

## Setup

- Redis on `localhost:6379`; TILA uses database 1. The server is shared with other projects, so never flush it.
- `npm run setup:api` installs the new dependencies; the embedding model downloads on first use.
- Tesseract is not installed (`brew install tesseract`) if it is to be compared.

## Pitfalls

- A running `npm run dev` or `uvicorn --reload` works on real data: new code processes real uploads at once.
- Use a temporary `MONGODB_DB_NAME` for live checks; the queue prefix follows it.
- `LLMRequest.images` is accepted by Gemini only; Groq and OpenAI refuse it so the gateway falls back.
