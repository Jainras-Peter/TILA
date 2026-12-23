# Turbo dev terminal

## Scope and status

Implemented and verified on branch `FE-React`. The Turbo changes are uncommitted as of this handoff. The preceding frontend baseline is commit `e3d2354` (Angular to React Rewrite). This handoff covers the development runner and its documentation. [Task history](../brain/task-history/turbo-dev-terminal.md) · [Decision record](../brain/decisions/ADR-0004-turbo-dev-terminal.md)

## Technologies

- **Turborepo 2.11.10** runs both dev tasks in parallel and displays a separate log view for each. This is the same version used by the AtlasAI checkout reviewed for the task.
- **npm** installs and runs Turbo from the repository root. The root package declares `npm@10.9.4` for package manager discovery.
- **Uvicorn and Vite** continue to serve FastAPI on port 8000 and React on port 4200.

## End-to-end flow

1. From `TILA/`, run `npm run dev` in an interactive terminal. The root [package scripts](../../package.json) first run the [preflight](../../scripts/dev-preflight.mjs) to check for the Python environment, API settings file, frontend dependencies, and Turbo.
2. Turbo resolves `dev:api` and `dev:web` using [turbo.json](../../turbo.json). Each task is persistent and bypasses caching. Loose environment mode passes the development environment to both processes.
3. Turbo draws the task list and selected output in one terminal. Press **↑** or **↓** to switch between API and Web logs. Both servers keep running. Press **Ctrl+C** to end the session. [Local development instructions](../frontend.md#development-and-build)

## Decisions

Use Turbo's terminal UI to match AtlasAI's controls while keeping Tila's existing npm scripts and package layout. The Python server is invoked through its existing npm script, so the API needs no workspace package. Retain the individual `npm run dev:api` and `npm run dev:web` commands for running one server on its own.

## Files and verification

| Files or check | Result |
|---|---|
| [package.json](../../package.json), [package-lock.json](../../package-lock.json), [turbo.json](../../turbo.json) | Configure and lock Turbo. A clean root `npm ci` installed Turbo 2.11.10. |
| [scripts/dev-preflight.mjs](../../scripts/dev-preflight.mjs), [.gitignore](../../.gitignore) | Check the local Turbo dependency and ignore its generated state. |
| `npm run dev -- --dry=json` | Resolved both actual development scripts as persistent tasks. |
| Interactive terminal smoke test | A temporary project using Tila's runner and test processes showed both tasks and switched between their distinct log outputs with the arrow keys. |
| `npm test` | Passed all five API tests and three frontend tests. |

## Known gaps and next steps

The live API and Web were already running from an earlier session. To avoid interrupting that session, the new runner's interactive check used test processes. Stop the existing dev session and run `npm run dev` again to use the new view with the live app. The task picker requires an interactive terminal. For streamed logs, run `npm run dev -- --ui=stream`.
