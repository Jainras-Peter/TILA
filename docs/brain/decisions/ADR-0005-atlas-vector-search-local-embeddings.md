# ADR-0005: Atlas Vector Search with local embeddings

**Date:** 2026-12-23
**Status:** accepted

## Decision

Passage text and embeddings live together in `documentChunks`, searched with Atlas Vector Search and filtered by `userId` and `notebookId`. Embeddings come from a local `BAAI/bge-small-en-v1.5` (384 dimensions, cosine).

## Rejected

- Chroma or FAISS: a second store to keep in step with Mongo.
- A hosted embedding API: per-call cost and rate limits.

## Consequences

Changing the model means rebuilding the index and every chunk. The model is English-focused.
