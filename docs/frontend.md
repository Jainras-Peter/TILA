# Frontend

TILA is a React and TypeScript SPA built with Vite and Tailwind CSS. The package is `Web/`.

## Structure

| Area | Path under `Web/src/app/` | Role |
|---|---|---|
| Routes | `App.tsx`, `core/paths.ts` | Public routes, guest redirects, and the protected dashboard. Link with `paths`, not typed-out URLs |
| API client | `core/services/api.ts` | Relative API requests, credentials, CSRF, and HTTP errors |
| Auth | `core/auth/` | FastAPI auth requests, session bootstrap, and the React auth context |
| Features | `features/` | Landing, auth, dashboard, notebook, document, tutor, mock-tests, study-path, analytics, settings |
| Layout | `layout/` | Public navbar, dashboard sidebar, and the page column |
| Shared | `shared/` | Components, sample subjects, and small helpers used by more than one feature |

Public routes are `/`, `/auth/login`, and `/auth/register`. These are protected:

| Route under `/dashboard` | Page | Data |
|---|---|---|
| `/` | Dashboard | Sample |
| `/notebooks`, `/notebooks/new`, `/notebooks/:notebookId` | Notebooks | Notebook API |
| `/tutor`, `/tutor/agents/new`, `/tutor/agents/:agentId`, `/tutor/skills` | AI Tutor | Sample |
| `/mock-tests`, `/mock-tests/new`, `/mock-tests/take`, `/mock-tests/result` | Mock tests | Sample |
| `/study-path`, `/study-path/new` | Study path | Sample |
| `/analytics` | Analytics | Sample |
| `/settings` | Settings | Name, email, username and sign-out are real. The rest is sample |

Sample data is in one `*-data.ts` file per feature. Replace that file with an API module when the backend exists. Inside a notebook, files are real and chat answers are samples. A notebook's colour and tutors are kept in the browser by `notebook-preferences.ts` until the notebook API stores them.

## Data flow

```text
React page → auth context or feature API module → shared API client → FastAPI
```

The app seeds the CSRF cookie and requests `/api/v1/users/me` before deciding how to route a guest or authenticated user. The shared client sends credentials and includes the CSRF header on write requests when the cookie is present. FastAPI owns the session. See the [authentication implementation](Implementations/authentication_2026-12-23.md) for the full browser-to-database flow.

For a new feature, put its screens and API calls under the feature folder. Reuse the shared client and [design tokens](design.md). Add the route to `App.tsx` and use the appropriate route guard.

## Development and build

From the repository root, run `npm ci` to install Turbo and `npm run setup` to install the service dependencies on a fresh checkout. Run `npm run dev` in an interactive terminal. Use **↑** and **↓** to switch between the `dev:api`, `dev:worker` and `dev:web` logs, and **Ctrl+C** to stop them. Run `npm run dev -- --ui=stream` for combined streaming output.

Vite's dev and preview servers use port 4200 and proxy `/api` and `/llm` to FastAPI on port 8000. See the [Web README](../Web/README.md) for build and hosting commands.
