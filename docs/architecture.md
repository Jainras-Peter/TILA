# Architecture

## High-level

```mermaid
flowchart TD
    Client["Frontend React"] <-->|REST /api/v1| API["Backend FastAPI"]
    API --> Controllers["Controllers"]
    Controllers --> Services["Domain services"]
    Services --> Gateway["LLM Gateway app/ai/gateway"]
    Services --> VectorDB["Vector store"]
    Services --> DB["Mongo repositories"]
    Services --> Storage["File storage"]
    Gateway --> MainLLM["Main LLM e.g. Groq"]
    Gateway --> FallbackLLM["Fallback LLM e.g. Gemini"]
```

## Stack

| Layer | Choice |
|-------|--------|
| Frontend | React, TypeScript, Vite, Tailwind |
| Backend | Python 3.12, FastAPI, uvicorn |
| App DB | MongoDB (Motor) |
| Vector | MongoDB Atlas Vector Search on `documentChunks` |
| LLM | `app/ai/gateway` with main + fallback providers |
| Jobs | BullMQ on Redis ([jobs.md](jobs.md)) |
| Dev runner | `npm run dev` (Turbo terminal UI for uvicorn, the worker and Vite) |

## Backend request flow

```text
Router (app/api/v1)
  → Middleware
  → Controller
  → Service
  → Repository
  → MongoDB
```

AI calls leave services only through `app/ai/gateway` (or factories for embeddings / vector stores / loaders).

## Frontend shape

```text
src/app/
  core/       guards, interceptors, models, shared API/auth services
  features/   auth, notebook, document, chat, quiz, dashboard, landing, settings
  layout/     navbar, sidebar, footer
  shared/     reusable components, pipes, directives
```

## RAG (target)

**Ingestion:** upload → storage → extract → clean → chunk → embed → vector DB → update status.

**Query:** question → embed → vector search → context → LLM → answer.

Document ingestion is expensive; design for background workers (see [jobs.md](jobs.md)).

## LLM gateway

Canonical door: `app/ai/gateway`. Retryable errors retry the same provider; permanent errors skip to fallback. Diagnostic routes: `GET/POST /llm` and `/api/v1/llm`. Details: [ai.md](ai.md), [archive/TILA.Architecture.md](archive/TILA.Architecture.md).

## Dependency direction

```text
api → controllers → services → repositories → core/database
                 ↘ app/ai/gateway
                 ↘ app/factories (embeddings, vector, loaders, chunkers)
```

Forbidden:

- Controllers with business logic
- Services importing FastAPI request/response types for domain work
- Direct Mongo access outside repositories
- New LLM client code outside `app/ai/gateway`
- Frontend components calling `HttpClient` directly (use `ApiService` / feature services)

## Dev ports

| Process | Port |
|---------|------|
| API | 8000 |
| React | 4200 (proxies `/api` and `/llm` to 8000) |
