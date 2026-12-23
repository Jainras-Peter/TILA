# Collections

Mongo collections for TILA. Auth collections are owned by **FastAPI Users + Beanie**; other app collections stay Motor repositories with camelCase fields (see [persistence.md](../persistence.md)).

| Collection | Purpose | Key fields | Indexes |
|------------|---------|------------|---------|
| `users` | Accounts (FastAPI Users / Beanie) | `email`, `hashed_password`, `username`, `name`, `is_active`, `is_superuser`, `is_verified` | unique `email` (case-insensitive), unique `username` |
| `accessTokens` | Active auth sessions (DatabaseStrategy) | `token`, `user_id`, `created_at` | unique `token` |
| `notebooks` | Learning workspaces | `_id`, `userId`, `title`, `createdAt` | `userId + createdAt (desc) + _id (desc)` |
| `documents` | Uploaded materials | `_id`, `userId`, `notebookId`, `name`, `mediaType`, `sizeBytes`, `status`, `storageKey`, `createdAt`, `attempts`, `claimId`, `leaseUntil`, `failureReason`, `unreadablePages` | `userId + notebookId + createdAt (desc) + _id (desc)` |
| `documentChunks` | Embedded passages | `_id` (`documentId:index`), `userId`, `notebookId`, `documentId`, `page`, `index`, `text`, `embedding` | `userId + documentId`; Atlas Vector Search `documentChunksVector` (384, cosine; filters `userId`, `notebookId`) |
| `conversations` | Chat threads | `userId`, `notebookId`, `title` | `userId + updatedAt` |
| `messages` | Chat messages | `conversationId`, `role`, `content`, `createdAt` | `conversationId + createdAt` |

### Auth naming exception

`users` and `accessTokens` follow FastAPI Users / Beanie field names (`snake_case` / library conventions), not TILA camelCase. Do not dual-case. Stock adapter stores the opaque session `token` string (not a hash) — see [ADR-0003](../brain/decisions/ADR-0003-fastapi-users-cookie-db.md).

`refreshTokens` from earlier plans is **not** used; sessions are `accessTokens`.

### Document status (closed set)

`UPLOADED` | `PROCESSING` | `READY` | `FAILED`

`UPLOADED` means the original and metadata were saved. Later ingestion moves
documents through `PROCESSING` before they are available to Tutor.

### Message role (closed set)

`USER` | `ASSISTANT` | `SYSTEM`

Update this file when adding a collection or index.
