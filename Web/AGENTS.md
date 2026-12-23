# TILA Frontend (agent)

Takes precedence for files under `Web/`. See the [root rules](../AGENTS.md).

Read [frontend.md](../docs/frontend.md) and [design.md](../docs/design.md). The landing page and dashboard are the live UI references.

- Build React function components and keep feature code in `src/app/features/`.
- Route API calls through `core/services/api.ts`. Keep auth and session handling in `core/auth/`.
- Use existing Tailwind tokens and feature styles.
- Vite serves the frontend on port 4200 and proxies `/api` and `/llm` to port 8000.
- Run `npm run check`, `npm test`, and `npm run build` from `Web/` to verify frontend changes.
