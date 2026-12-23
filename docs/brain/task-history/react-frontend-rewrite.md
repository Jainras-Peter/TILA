---
slug: react-frontend-rewrite
status: done
started-at: 2026-12-23
last-phase: handoff
product: TILA
branches: []
---

## Goal

Move TILA’s landing page, auth, and dashboard from Angular to React while preserving the design and current behavior.

## Notes

### 2026-12-23 — implemented and verified

- React, TypeScript, Vite, and React Router replace Angular under `Web/`. Keep the existing Tailwind design, FastAPI cookie session, local ports, and URL structure.
- Sign-out waits for FastAPI confirmation and shows a retry message when the request fails.
- Chrome verified registration, duplicate registration, invalid credentials, session restoration, route guards, sign-out, and direct links in the built app using an isolated MongoDB instance. Compared all four screens to Angular at desktop and mobile widths.
- The frontend build and type checks passed. All eight frontend and API tests passed. The root check still reports existing Ruff violations in the Python API.
