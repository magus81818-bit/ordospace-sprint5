# services

Service files own business-flow rules that are not tied to one visual component.

## Current Files

- `session.service.js`
  - Stores the current role in `localStorage`.
  - Exposes the active role through `window.ORDO_ROLE`.
  - Switches to the correct home screen when the role changes.
  - Resolves a demo role from the login email.
  - Creates the mock session object at `window._ordoSession`.

## Future Candidates

- Approval state changes such as approve, reject, and hold.
- Inquiry submission handling.
- Project action rules shared by client/admin/worker screens.

The screen owns buttons and forms. The service owns the rule behind the action.