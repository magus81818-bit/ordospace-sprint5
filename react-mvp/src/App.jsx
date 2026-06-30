import { Link, NavLink, Outlet } from "react-router-dom";

import {
  LIFECYCLE_STEPS,
  getAvailableTransitions,
  getCardsForRole,
  getLifecycleStepForStatus,
  getRoleLabel,
  getStatusLabel,
} from "./domain/module-card.model.mjs";
import { modelSnapshot, mvpSeed } from "./data/mvp-seed.mjs";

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
  const summary = modelSnapshot.cardSummary;
  const lifecycleRows = LIFECYCLE_STEPS.map((step) => ({
    ...step,
    count: step.statuses.reduce(
      (total, status) => total + (summary.byStatus[status] ?? 0),
      0,
    ),
  }));

  return (
    <section className="page-stack">
      <p className="eyebrow">Round 4 data model</p>
      <h1>Shared ModuleCard data is connected.</h1>
      <p className="lead">
        The React MVP now has a single local data source for users, roles,
        ModuleCards, comments, and activity events.
      </p>

      <div className="status-grid" aria-label="Round 4 seed data checkpoints">
        <StatusCard
          title="Seed cards"
          value={String(modelSnapshot.cards)}
          meta={`${summary.averageProgress}% average progress`}
        />
        <StatusCard
          title="Users"
          value={String(modelSnapshot.users)}
          meta="Admin, workers, client"
        />
        <StatusCard
          title="Activity events"
          value={String(modelSnapshot.activities)}
          meta={`${modelSnapshot.comments} comments linked`}
        />
      </div>

      <div className="data-panel">
        <h2>Lifecycle coverage</h2>
        <div className="metric-list">
          {lifecycleRows.map((step) => (
            <div className="metric-row" key={step.id}>
              <span>{step.label}</span>
              <strong>
                {step.count} {step.count === 1 ? "card" : "cards"}
              </strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function AuthScreen() {
  return (
    <section className="page-stack">
      <p className="eyebrow">Auth placeholder</p>
      <h1>Seed users are ready for local login.</h1>
      <p className="lead">
        Round 4 defines the users that later rounds will use for local session
        persistence and role routing.
      </p>

      <div className="data-panel">
        <h2>Seed accounts</h2>
        <div className="user-list">
          {mvpSeed.users.map((user) => (
            <article className="user-row" key={user.id}>
              <strong>{user.name}</strong>
              <span>{getRoleLabel(user.role)}</span>
              <small>{user.email}</small>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function RoleWorkspaceScreen({ role }) {
  const notes = roleNotes[role] ?? [];
  const seedUser = getPrimaryUserForRole(role);
  const visibleCards = getCardsForRole(
    mvpSeed.moduleCards,
    role,
    seedUser?.id,
  );

  return (
    <section className="page-stack">
      <p className="eyebrow">{role} workspace</p>
      <h1>{getRoleLabel(role)} seed view is connected.</h1>
      <p className="lead">
        This page previews which ModuleCards the role will see once the list and
        detail screens are built.
      </p>

      <ul className="check-list">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>

      <div className="status-grid compact-grid" aria-label={`${role} seed summary`}>
        <StatusCard
          title="Seed user"
          value={seedUser?.name ?? "Unassigned"}
          meta={seedUser?.email ?? "No seed account"}
        />
        <StatusCard
          title="Visible cards"
          value={String(visibleCards.length)}
          meta="Role-filtered seed view"
        />
        <StatusCard
          title="Open actions"
          value={String(countAvailableActions(visibleCards, role))}
          meta="Based on status transitions"
        />
      </div>

      <div className="card-preview-list" aria-label={`${role} seed cards`}>
        {visibleCards.slice(0, 4).map((card) => {
          const lifecycleStep = getLifecycleStepForStatus(card.status);
          const transitions = getAvailableTransitions(card, role);

          return (
            <article className="module-preview" key={card.id}>
              <div>
                <span className="card-kicker">{card.phase}</span>
                <h2>{card.title}</h2>
                <p>{card.summary}</p>
              </div>
              <dl className="card-meta">
                <div>
                  <dt>Status</dt>
                  <dd>{getStatusLabel(card.status)}</dd>
                </div>
                <div>
                  <dt>Lifecycle</dt>
                  <dd>{lifecycleStep?.label ?? "Unmapped"}</dd>
                </div>
                <div>
                  <dt>Actions</dt>
                  <dd>{transitions.length}</dd>
                </div>
              </dl>
            </article>
          );
        })}
      </div>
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

function StatusCard({ title, value, meta }) {
  return (
    <article className="status-card">
      <span>{title}</span>
      <strong>{value}</strong>
      {meta ? <small>{meta}</small> : null}
    </article>
  );
}

function getPrimaryUserForRole(role) {
  return mvpSeed.users.find((user) => user.role === role);
}

function countAvailableActions(cards, role) {
  return cards.reduce(
    (total, card) => total + getAvailableTransitions(card, role).length,
    0,
  );
}
