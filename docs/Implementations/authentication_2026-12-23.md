# Tila authentication

## Scope and status

Tila supports account registration, username and password sign-in, session restoration on refresh, a protected dashboard, and sign-out. The dashboard sidebar shows the signed-in user's profile. This is the authentication MVP. Password recovery, email verification, and a screen for managing sessions across devices are still open.

This report describes the `Notebook` branch as of December 23, 2026. The FastAPI implementation landed in `e8bfe74`. The React port landed in `e3d2354` and uses the same backend contract. [Task history](../brain/task-history/auth-login.md) · [Authentication decision](../brain/decisions/ADR-0003-fastapi-users-cookie-db.md)

## Technology stack

| Layer | Technology | Role |
|---|---|---|
| Frontend | React, TypeScript, React Router, Tailwind CSS | Renders auth forms and the dashboard. React context tracks the current user and session readiness. React Router controls guest and protected routes. |
| Browser HTTP | Fetch and Vite | The shared client sends credentialed requests to `/api/v1`. Vite forwards those requests to FastAPI during local development. |
| Backend | Python 3.12, FastAPI, FastAPI Users | Provides registration, login, logout, and current-user endpoints. Tila's `UserManager` authenticates by username. |
| Passwords | FastAPI Users `PasswordHelper`, pwdlib, Argon2 | Hashes new passwords and verifies stored hashes during sign-in. |
| Sessions | FastAPI Users `CookieTransport` and `DatabaseStrategy` | Sends an opaque session token in an HTTP-only cookie. Looks up the session in MongoDB and revokes it on sign-out. |
| Persistence | MongoDB or MongoDB Atlas, Motor, Beanie | Stores accounts in `users` and sessions in `accessTokens`. The user model declares a unique username index. |
| Request protection | `starlette-csrf` and FastAPI CORS middleware | Checks the CSRF cookie and header on auth writes and uses a configured list of allowed origins. |

Sources for the stack are the [frontend package](../../Web/package.json), [API package](../../API/pyproject.toml), [auth backend](../../API/app/core/users.py), [database initialization](../../API/app/core/database.py), and [middleware setup](../../API/app/main.py).

## End-to-end flow

```mermaid
sequenceDiagram
    actor Student
    participant Web as React app
    participant API as FastAPI Users
    participant DB as MongoDB

    Web->>API: GET /api/v1/auth/csrf
    API-->>Web: Set CSRF cookie
    Web->>API: GET /api/v1/users/me
    API-->>Web: Current user or 401

    opt New account
        Student->>Web: Submit registration
        Web->>API: POST /api/v1/auth/register
        API->>DB: Create user with password hash
        API-->>Web: 201 Created
    end

    Student->>Web: Sign in or continue after registration
    Web->>API: POST /api/v1/auth/cookie/login
    API->>DB: Find username and store session after password verification
    API-->>Web: 204 and HTTP-only session cookie
    Web->>API: GET /api/v1/users/me
    API-->>Web: Profile
    Web-->>Student: Protected dashboard

    Student->>Web: Sign out
    Web->>API: POST /api/v1/auth/cookie/logout
    API->>DB: Remove current session
    API-->>Web: 204 and clear session cookie
    Web-->>Student: Landing page
```

### 1. Open the app or refresh

[AuthProvider](../../Web/src/app/core/auth/AuthProvider.tsx) calls `restoreSession()` on mount. It requests `GET /api/v1/auth/csrf`, then `GET /api/v1/users/me`. The browser sends any existing session cookie, so a valid session restores the profile after a refresh. If the user request fails, the app treats the visitor as signed out.

[The route guards](../../Web/src/app/App.tsx) wait for that initial check. Signed-out visitors opening `/dashboard` go to `/auth/login`. Signed-in users who open `/auth/login` or `/auth/register` go to `/dashboard`.

### 2. Register or sign in

- **Register.** [AuthPage](../../Web/src/app/features/auth/AuthPage.tsx) collects name, email, username, and password. The [auth client](../../Web/src/app/core/auth/auth-api.ts) posts JSON to `/api/v1/auth/register`. The [API schema](../../API/app/schemas/user.py) validates the submitted profile fields. FastAPI Users creates the account, storing a password hash. Once registration succeeds, React calls the same login flow used by the sign-in page.
- **Sign in.** React posts the username and password as URL-encoded form data to `/api/v1/auth/cookie/login`. [UserManager.authenticate()](../../API/app/core/users.py) looks up the username and verifies the password. FastAPI Users rejects invalid credentials or inactive users. On success, it writes the session to `accessTokens` and returns HTTP `204` with the auth cookie. React then requests `/api/v1/users/me`, stores the profile in context, and opens the dashboard.
- **Form feedback.** The UI disables submission while a request is in progress. It displays feedback when login fails or registration cannot be completed.

### 3. Sign out

The [dashboard sidebar](../../Web/src/app/layout/sidebar/Sidebar.tsx) calls `POST /api/v1/auth/cookie/logout`. FastAPI Users removes the current session from MongoDB and clears the cookie. React clears its current user and returns to the landing page after success or when the API reports that the session is already unauthenticated. Other failures keep the profile open and show a retry message.

## Session and API decisions

- FastAPI owns session validity. React keeps the profile in memory, and the browser manages the `tilaauth` cookie. The cookie defaults to seven days, uses `HttpOnly` and `SameSite=Lax`, and receives the `Secure` attribute in production.
- The [shared HTTP client](../../Web/src/app/core/services/api.ts) sends credentials with API requests and copies the readable `csrftoken` cookie into the `x-csrftoken` header on writes. `CSRFMiddleware` explicitly requires the check for registration, cookie login, and cookie logout. The frontend currently expects those default CSRF names.
- Future protected API handlers can depend on `current_active_user` from [auth dependencies](../../API/app/dependencies/auth.py). React redirects guide navigation. FastAPI establishes the identity for API requests and remains responsible for resource authorization.
- FastAPI Users' Beanie adapter stores the opaque session token in the database. The persistence tradeoff is documented in [ADR-0003](../brain/decisions/ADR-0003-fastapi-users-cookie-db.md).

For environment variables and local proxy settings, see [Configuration](../config.md#frontend) and [Vite config](../../Web/vite.config.ts).

## Verification and remaining work

- `npm test` passed on December 23, 2026. The [three frontend auth tests](../../Web/test/auth-api.test.mjs) cover session initialization, registration followed by form-encoded login, and logout error handling. The five Python tests cover the LLM gateway.
- During the React rewrite, Chrome checks against FastAPI and an isolated MongoDB verified registration, duplicate registration feedback, invalid credentials, protected redirects, session restoration on refresh, and sign-out. Those checks were run for the rewrite and recorded in its [task history](../brain/task-history/react-frontend-rewrite.md).
- Authentication still needs a committed backend integration suite for the register, login, current-user, and logout endpoints. Password recovery, email verification, and multi-device session management remain outside the MVP.
