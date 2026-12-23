# TILA Web

TILA uses React, TypeScript, Vite, and Tailwind CSS.

From the repository root, run `npm ci` to install Turbo and `npm run setup` to install both services. Run `npm run dev` to start FastAPI on port 8000 and the web app on port 4200. In the Turbo task list, use **↑** and **↓** to switch between `dev:api` and `dev:web` logs. Press **Ctrl+C** to stop both servers.

Use `npm run dev:web` when the API is already running. See the [development guide](../docs/frontend.md#development-and-build) for streaming logs.

From `Web/`:

| Command | Purpose |
|---|---|
| `npm run check` | Type-check the frontend |
| `npm test` | Check the authentication API client and saved notebook choices |
| `npm run build` | Type-check and write the production app to `dist/` |
| `npm run preview` | Serve the built app at port 4200 and proxy API requests to port 8000 |

For production, serve `dist/` with an SPA fallback to `index.html` and route `/api` and `/llm` to FastAPI before applying the fallback. The browser uses relative URLs and sends the session cookie to the same origin.
