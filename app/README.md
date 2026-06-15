# app

This folder is the structured source area for the ORDOSPACE Sprint 5 static prototype.

The public page still runs as a static HTML app, but code is being separated by responsibility so future dashboard work does not require editing one giant script.

| Folder | Responsibility | Simple Meaning |
|---|---|---|
| `config/` | Roles, menus, route labels, copy constants, Tailwind tokens | Operating rules |
| `data/` | Local sample data | Temporary storage |
| `domain/` | Future domain concepts such as Role, Project, Approval | Vocabulary |
| `layout/` | Future shell layout pieces | Building frame |
| `repos/` | Mock-data lookup, sorting, metrics, and future API replacement point | Data desk |
| `router/` | Hash route changes, visible screen switching, active navigation state | Guide signs |
| `screens/` | User-visible page/screen workflows | Rooms |
| `services/` | Business-flow helpers such as role/session/login routing | Staff logic |
| `styles/` | CSS presentation | Interior finish |
| `ui/` | Reusable visual fragments like badges, cards, tabs, wrappers | Lego blocks |
| `qa/` | Manual smoke-check notes | Inspection list |

## Current State

Already split out:

- Router: `router/hash-router.js`
- Session service: `services/session.service.js`
- Room data: `data/room.data.js`
- Room repo helpers: `repos/room.repo.js`
- Dashboard screen widgets: `screens/room-dashboard.screen.js`
- Auth screen workflow: `screens/auth.screen.js`
- Client workspace screens: `screens/client-workspace.screen.js`
- Room UI helpers: `ui/room.ui.js`

Still in `main.js`:

- Admin/worker screen renderers
- Global shell UI wiring
- Some one-off UI handlers
- QA helper code

No additional split is required for the current Sprint 5 landing-page submission. The next useful cleanup would be admin/worker screens, but only when those areas become active product scope.
