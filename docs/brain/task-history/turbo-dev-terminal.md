---
slug: turbo-dev-terminal
status: done
started-at: 2026-12-23
last-phase: handoff
product: TILA
branches: [FE-React]
---

## Goal

Start Tila's API and Web from one command and switch between their logs using the AtlasAI-style task list.

## Notes

### 2026-12-23 — implemented and handed off

- Replaced the root `concurrently` runner with Turborepo 2.11.10. `npm run dev` checks prerequisites, starts `dev:api` and `dev:web`, and opens the task picker in an interactive terminal.
- Kept the standalone service commands and existing ports. Set both tasks to run without caching and pass through the local development environment.
- Working tree changes are on `FE-React`, based on `e3d2354`. The key files are [package.json](../../../package.json), [turbo.json](../../../turbo.json), and the [dev preflight](../../../scripts/dev-preflight.mjs).
- A clean root install and Turbo dry run passed. The interactive smoke test verified arrow-key switching with two test processes. All eight project tests passed.
- Stop an existing dev session before restarting with `npm run dev`. On terminals that need combined output, use `npm run dev -- --ui=stream`.
- [Implementation report](../../Implementations/turbo-dev-terminal_2026-12-23.md) · [ADR-0004](../decisions/ADR-0004-turbo-dev-terminal.md)
