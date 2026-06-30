# ORDOSPACE React MVP

This folder contains the React MVP work area. It is intentionally separate from the existing static production app until the React release candidate is reviewed.

## Commands

- `npm run mvp:dev` starts the React MVP development server.
- `npm run mvp:build` builds the React MVP into `dist-react/`.
- `npm run build` still builds the existing static production app.

## Current Round

Round 4 adds the shared local data model and seed data. Product actions, localStorage persistence, and the full ModuleCard lifecycle UI start in later rounds.

## Data Model

- `src/domain/module-card.model.mjs` owns roles, statuses, lifecycle steps, transitions, and query helpers.
- `src/data/mvp-seed.mjs` owns seed users, ModuleCards, comments, and activity events.
- `scripts/validate-seed.mjs` verifies that seed records reference valid users, cards, statuses, priorities, and activity types.
