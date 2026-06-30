# ORDOSPACE React MVP

This folder contains the React MVP work area. It is intentionally separate from the existing static production app until the React release candidate is reviewed.

## Commands

- `npm run mvp:dev` starts the React MVP development server.
- `npm run mvp:build` builds the React MVP into `dist-react/`.
- `npm run build` still builds the existing static production app.

## Current Round

Round 6 extracts reusable UI primitives from the growing App screen. Product actions and the full ModuleCard lifecycle UI start in later rounds.

## Data Model

- `src/domain/module-card.model.mjs` owns roles, statuses, lifecycle steps, transitions, and query helpers.
- `src/data/mvp-seed.mjs` owns seed users, ModuleCards, comments, and activity events.
- `scripts/validate-seed.mjs` verifies that seed records reference valid users, cards, statuses, priorities, and activity types.

## Session Model

- `src/session/session.service.mjs` owns the localStorage session contract and route helpers.
- `src/session/SessionContext.jsx` exposes sign in, sign out, current user, and authentication state to React screens.
- `scripts/validate-session.mjs` verifies the seed-user session contract without a browser.

## UI Primitives

- `src/ui/Button.jsx` owns app-level button and link variants.
- `src/ui/StatusCard.jsx` owns status cards and status-card grids.
- `src/ui/Panel.jsx` owns reusable data panels, notice panels, and metric lists.
- `src/ui/AccountOption.jsx` owns selectable seed account cards.
- `src/ui/ModulePreviewCard.jsx` owns ModuleCard preview display.
- `src/ui/SessionCard.jsx` owns the sidebar session summary.
