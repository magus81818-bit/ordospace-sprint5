# screens

A screen file owns behavior for a user-visible page or view. It can call services, repos, and UI helpers, but should stay focused on one screen-level workflow.

## Current Files

- `auth.screen.js`
  - Owns login, forgot-password, reset-password, social-login mock entry, and auth view switching.
  - Calls `app/services/session.service.js` when it needs to create the mock login session.

- `client-workspace.screen.js`
  - Owns the client dashboard, project timeline, card detail modal, artifacts tab, and approval review flow.
  - Uses the current ModuleCard helpers from `app/main.js` while the static prototype is being split gradually.

- `room-dashboard.screen.js`
  - Renders dashboard hub widgets: urgent actions, activity feed, weekly reports, suggestions, and room context labels.
  - Reads calculated values through `app/repos/room.repo.js` and keeps display rendering here.

## Next Candidates

- Admin screens.
- Worker screens.

For the Sprint 5 assignment, the screen split is enough. Admin and worker screens should be extracted later only when those dashboards need deeper development.
