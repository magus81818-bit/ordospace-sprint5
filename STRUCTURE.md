# ORDOSPACE Structured Source

This project started as one deployable `index.html`. The current work keeps the same landing page and CTA behavior, but separates code by ownership so the next dashboard updates can be managed safely.

## Current Split

- `index.html`
  - Runtime entry point and page markup.
  - Loads local CSS and JavaScript modules under `app/`.

- `app/config/`
  - App-wide constants: roles, menus, route labels, role labels, CTA labels, and Tailwind tokens.

- `app/data/`
  - Local mock/sample data used by the static prototype.

- `app/repos/`
  - Read/query helpers over mock data.
  - This is the future replacement point for API/database calls.

- `app/services/`
  - Business-flow helpers that are not tied to one visual component.
  - Current service: active role, role switching, mock login session creation, and role-home routing.

- `app/screens/`
  - Page or screen-level behavior that the user actually sees.
  - `auth.screen.js`: login, forgot-password, reset-password, social-login mock entry, and auth view switching.
  - `client-workspace.screen.js`: client dashboard, project timeline/detail modal, and approval review rendering.
  - `room-dashboard.screen.js`: dashboard hub widgets and dashboard context labels.

- `app/ui/`
  - Reusable visual builders: room badges, metric cards, tabs, headers, wrappers, cross-links, and escaping helpers.

- `app/styles/`
  - Extracted CSS from the original single HTML page.

- `app/main.js`
  - Still the temporary mixed layer.
  - Already removed: config, data, router, session service, room repo helpers, room dashboard widgets, room UI helpers, auth workflow, and client workspace screens.
  - Still remaining: admin/worker screen renderers, global shell UI wiring, some one-off UI handlers, and QA helpers.

## Refactor Order

1. Done: move app config to `app/config/`.
2. Done: move mock data to `app/data/`.
3. Done: move hash routing to `app/router/`.
4. Done: move role/session workflow to `app/services/`.
5. Done: move room query/metric helpers to `app/repos/`.
6. Done: move dashboard hub rendering to `app/screens/room-dashboard.screen.js`.
7. Done: move repeated room UI builders to `app/ui/room.ui.js`.
8. Done: move auth view/form workflow to `app/screens/auth.screen.js`.
9. Done: move client-facing dashboard/project/approval renderers to `app/screens/client-workspace.screen.js`.

No more refactor rounds are required for the Sprint 5 submission. Admin/worker extraction can wait until those dashboards become real product work.

## Safety Rule

This refactor is code-organization work only. Do not change the landing copy, CTA, or login behavior unless explicitly requested.
