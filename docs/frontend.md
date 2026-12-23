# Frontend

TILA is a React and TypeScript SPA built with Vite and Tailwind CSS. The package is `Web/`.

## Structure

| Area | Path under `Web/src/app/` | Role |
|---|---|---|
| Routes | `App.tsx` | Public routes, guest redirects, and the protected dashboard |
| API client | `core/services/api.ts` | Relative API requests, credentials, CSRF, and HTTP errors |
| Auth | `core/auth/` | FastAPI auth requests, session bootstrap, and the React auth context |
| Features | `features/` | Landing, sign-in and registration, and the dashboard |
| Layout | `layout/` | Public navbar and dashboard sidebar |

Public routes are `/`, `/auth/login`, and `/auth/register`. The protected dashboard includes `/dashboard/notebooks`, `/dashboard/notebooks/new`, and `/dashboard/notebooks/:notebookId`. Recent notebooks come from the notebook API. Other dashboard widgets still use sample data.

## Data flow

```text
React page → auth context or feature API module → shared API client → FastAPI
```

The app seeds the CSRF cookie and requests `/api/v1/users/me` before deciding how to route a guest or authenticated user. The shared client sends credentials and includes the CSRF header on write requests when the cookie is present. FastAPI owns the session. See the [authentication implementation](Implementations/authentication_2026-12-23.md) for the full browser-to-database flow.

For a new feature, put its screens and API calls under the feature folder. Reuse the shared client and [design tokens](design.md). Add the route to `App.tsx` and use the appropriate route guard.

## Development and build

From the repository root, run `npm ci` to install Turbo and `npm run setup` to install the service dependencies on a fresh checkout. Run `npm run dev` in an interactive terminal. Use **↑** and **↓** to switch between the `dev:api`, `dev:worker` and `dev:web` logs, and **Ctrl+C** to stop them. Run `npm run dev -- --ui=stream` for combined streaming output.

Vite's dev and preview servers use port 4200 and proxy `/api` and `/llm` to FastAPI on port 8000. See the [Web README](../Web/README.md) for build and hosting commands.
