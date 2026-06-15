# ORDOSPACE Sprint 5

ORDOSPACE Sprint Mission 5 submission and working frontend.

The first deployed version was a single `index.html`. The current version keeps the same page behavior, but separates the code into smaller areas so future dashboard work is easier to inspect and maintain.

## Runtime Entry

- `index.html`
  - Loads the public landing page markup.
  - Loads CDN dependencies.
  - Connects the separated local files under `app/`.

## Code Areas

### UI

- `app/styles/app.css`
  - Visual styling extracted from the original HTML.
  - Controls layout, color, spacing, responsive behavior, and component appearance.
- `app/ui/`
  - Contains `room.ui.js`.
  - Builds repeated room UI fragments such as badges, metric cards, tabs, headers, cross-links, and wrappers.

### Service

- `app/main.js`
  - Current static-app behavior layer.
  - Router code has been moved out.
  - Role/session service code has been moved out.
  - Room data query and metric helpers have been moved out.
  - Room dashboard widget rendering has been moved out.
  - Auth screen switching and auth form workflow have been moved out.
  - Room repeated UI helpers have been moved out.
  - Client dashboard, project, and approvals rendering have been moved out.
  - Still contains admin/worker screen rendering, global shell UI, QA helpers, and some one-off UI logic.
  - Future refactor target: split admin/worker screens only when the dashboard scope grows.
- `app/services/`
  - Contains `session.service.js`.
  - Handles active role storage, role switching, role-home routing, mock login session creation, and email-to-role resolution.
  - Future service targets: approvals, inquiry handling, and project actions.
- `app/router/`
  - Contains `hash-router.js`.
  - Handles hash route transitions such as `#landing`, `#auth`, `#dashboard`, `#inquiry`, role guards, and active navigation state.
- `app/screens/`
  - Contains `auth.screen.js`.
  - Owns login, forgot-password, reset-password, social-login mock entry, and auth view switching.
  - Contains `client-workspace.screen.js`.
  - Renders the client dashboard, project timeline/detail modal, and approval review screens.
  - Contains `room-dashboard.screen.js`.
  - Renders the dashboard hub widgets for urgent actions, activity feed, weekly reports, suggestions, and room context labels.

### Repo

- `app/repos/`
  - Contains `room.repo.js`.
  - Reads `ORDO_ROOM_DATA` and calculates project/action/report lookup values and dashboard metrics.
  - In the current static prototype, this reads local mock data. A future real service can replace this layer with API or database calls.
- `app/data/`
  - Mock/sample data extracted from the original page.
- `app/config/`
  - App configuration, menu definitions, role labels, route labels, and Tailwind design tokens.
- `app/qa/`
  - Manual smoke-check list for verifying the deployed page.

## Current Rule

Do not change the landing message, CTA, or login flow unless the user explicitly requests it. This refactor is for code management only.
