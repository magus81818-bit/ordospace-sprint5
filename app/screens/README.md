# screens

A screen file owns behavior for a user-visible page or view. It can call services, repos, and UI helpers, but should stay focused on one screen-level workflow.

## Current Files

- `auth.screen.js`
  - Owns login, forgot-password, reset-password, social-login mock entry, and auth view switching.
  - Calls `app/services/session.service.js` when it needs to create the mock login session.

- `room-dashboard.screen.js`
  - Renders dashboard hub widgets: urgent actions, activity feed, weekly reports, suggestions, and room context labels.
  - Reads calculated values through `app/repos/room.repo.js` and keeps display rendering here.

## Next Candidates

- Client screens: dashboard, project, approvals, inquiry.
- Admin screens.
- Worker screens.

Next round target: move the client-facing screen renderers that still live in `app/main.js` into a focused screen file.