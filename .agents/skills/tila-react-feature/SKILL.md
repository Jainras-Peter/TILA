---
name: tila-react-feature
description: Add a TILA React page, feature API module, or route using the shared frontend conventions.
---

# TILA React feature

1. Read `Web/AGENTS.md`, `docs/frontend.md`, and `docs/design.md`.
2. Add the page and any feature-specific APIs in `Web/src/app/features/`. Put shared request behavior in the existing API client.
3. Add the route to `Web/src/app/App.tsx` and check the existing session guards when it requires authentication.
4. Use existing Tailwind tokens for the layout and verify the feature with the frontend checks.
