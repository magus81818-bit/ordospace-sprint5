import { Link, NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/", label: "Overview" },
  { to: "/auth", label: "Auth" },
  { to: "/workspace/admin", label: "Admin" },
  { to: "/workspace/worker", label: "Worker" },
  { to: "/workspace/client", label: "Client" },
];

const roleNotes = {
  admin: [
    "Create and assign ModuleCards.",
    "Review submitted work before client delivery.",
  ],
  worker: [
    "Update progress, QC status, and work notes.",
    "Submit ready ModuleCards for admin review.",
  ],
  client: [
    "Review delivered ModuleCards.",
    "Approve or request a revision.",
  ],
};

export function AppShell() {
  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="React MVP navigation">
        <Link className="brand" to="/">
          <span className="brand-mark" aria-hidden="true">
            O
          </span>
          <span>
            <strong>ORDOSPACE</strong>
            <small>React MVP</small>
          </span>
        </Link>

        <nav className="nav-list">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive ? "nav-link is-active" : "nav-link"
              }
              end={item.to === "/"}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="main-panel">
        <Outlet />
      </main>
    </div>
  );
}

export function OverviewScreen() {
  return (
    <section className="page-stack">
      <p className="eyebrow">Round 3 foundation</p>
      <h1>React MVP shell is ready for the ModuleCard lifecycle.</h1>
      <p className="lead">
        This foundation keeps the deployed static site untouched while the React
        MVP grows in a separate workspace.
      </p>

      <div className="status-grid" aria-label="Round 3 checkpoints">
        <StatusCard title="Framework" value="Vite + React" />
        <StatusCard title="Navigation" value="React Router" />
        <StatusCard title="Scope" value="One ModuleCard lifecycle" />
      </div>
    </section>
  );
}

export function AuthScreen() {
  return (
    <section className="page-stack">
      <p className="eyebrow">Auth placeholder</p>
      <h1>Local login starts in a later round.</h1>
      <p className="lead">
        Round 3 only proves the route surface. Session persistence and role
        selection will be added after the shared data model is defined.
      </p>
    </section>
  );
}

export function RoleWorkspaceScreen({ role }) {
  const notes = roleNotes[role] ?? [];

  return (
    <section className="page-stack">
      <p className="eyebrow">{role} workspace</p>
      <h1>{capitalize(role)} route is connected.</h1>
      <p className="lead">
        This page is a routing checkpoint before the actual ModuleCard actions
        are implemented.
      </p>

      <ul className="check-list">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </section>
  );
}

export function NotFoundScreen() {
  return (
    <section className="page-stack">
      <p className="eyebrow">Route fallback</p>
      <h1>This React MVP route does not exist yet.</h1>
      <p className="lead">
        Use the navigation to return to a connected MVP checkpoint route.
      </p>
      <Link className="primary-link" to="/">
        Back to overview
      </Link>
    </section>
  );
}

function StatusCard({ title, value }) {
  return (
    <article className="status-card">
      <span>{title}</span>
      <strong>{value}</strong>
    </article>
  );
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
