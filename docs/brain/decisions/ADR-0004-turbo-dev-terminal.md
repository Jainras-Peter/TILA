# ADR-0004: Run local development tasks with Turbo

- **Status** Accepted
- **Date** 2026-12-23
- **Supersedes** [ADR-0002](ADR-0002-dev-runner.md)

## Context

Tila developers need to inspect API and Web logs independently while running both services. AtlasAI provides that workflow through Turborepo's terminal UI. Tila already starts both services through npm scripts, including Python's Uvicorn process.

## Decision

Use Turborepo 2.11.10 as the root dev runner. Define `dev:api` and `dev:web` as persistent, uncached tasks in [turbo.json](../../../turbo.json). Preserve the [existing service scripts](../../../package.json) and use loose environment mode so they receive the local development environment. Configure the interactive terminal as the default view.

## Consequences

Developers can switch between per-service logs in one terminal. The individual npm commands are still available, and `npm run dev -- --ui=stream` selects combined streaming output. The root npm install provides the Turbo dependency. [Implementation report](../../Implementations/turbo-dev-terminal_2026-12-23.md)
