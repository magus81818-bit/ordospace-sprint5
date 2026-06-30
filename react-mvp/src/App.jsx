import { useMemo, useState } from "react";
import {
  Link,
  Navigate,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { modelSnapshot, mvpSeed } from "./data/mvp-seed.mjs";
import {
  LIFECYCLE_STEPS,
  getAvailableTransitions,
  getCardsForRole,
  getLifecycleStepForStatus,
  getRoleLabel,
  getStatusLabel,
} from "./domain/module-card.model.mjs";
import { useSession } from "./session/SessionContext.jsx";
import {
  getSafePostLoginPath,
  getWorkspacePathForRole,
} from "./session/session.service.mjs";

const navItems = [
  { to: "/", label: "Overview", public: true },
  { to: "/auth", label: "Login", public: true },
  { to: "/workspace/admin", label: "Admin", role: "admin" },
  { to: "/workspace/worker", label: "Worker", role: "worker" },
  { to: "/workspace/client", label: "Client", role: "client" },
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
  const { session, currentUser, isAuthenticated, signOut } = useSession();
  const navigate = useNavigate();
  const visibleNavItems = navItems.filter(
    (item) => item.public || item.role === session?.role,
  );

  function handleSignOut() {
    signOut();
    navigate("/auth", { replace: true });
  }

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
          {visibleNavItems.map((item) => (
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

        <div className="session-card">
          {isAuthenticated ? (
            <>
              <span className="session-label">Signed in</span>
              <strong>{currentUser.name}</strong>
              <small>{getRoleLabel(currentUser.role)}</small>
              <button className="text-button" type="button" onClick={handleSignOut}>
                Log out
              </button>
            </>
          ) : (
            <>
              <span className="session-label">Session</span>
              <strong>Not signed in</strong>
              <small>Choose a seed account to continue.</small>
              <Link className="text-button as-link" to="/auth">
                Go to login
              </Link>
            </>
          )}
        </div>
      </aside>

      <main className="main-panel">
        <Outlet />
      </main>
    </div>
  );
}

export function OverviewScreen() {
  const { isAuthenticated, currentUser } = useSession();
  const summary = modelSnapshot.cardSummary;
  const lifecycleRows = LIFECYCLE_STEPS.map((step) => ({
    ...step,
    count: step.statuses.reduce(
      (total, status) => total + (summary.byStatus[status] ?? 0),
      0,
    ),
  }));
  const workspacePath = currentUser
    ? getWorkspacePathForRole(currentUser.role)
    : "/auth";

  return (
    <section className="page-stack">
      <p className="eyebrow">Round 5 session routing</p>
      <h1>Local login now controls role workspaces.</h1>
      <p className="lead">
        Seed users can sign in locally, keep their session after refresh, and
        access only their matching workspace route.
      </p>

      <div className="action-row">
        <Link className="primary-link" to={workspacePath}>
          {isAuthenticated ? "Open my workspace" : "Choose an account"}
        </Link>
        {isAuthenticated ? (
          <span className="inline-note">
            Signed in as {currentUser.name} · {getRoleLabel(currentUser.role)}
          </span>
        ) : null}
      </div>

      <div className="status-grid" aria-label="Round 5 checkpoints">
        <StatusCard
          title="Seed cards"
          value={String(modelSnapshot.cards)}
          meta={`${summary.averageProgress}% average progress`}
        />
        <StatusCard
          title="Session"
          value={isAuthenticated ? "Active" : "Required"}
          meta="Stored in localStorage"
        />
        <StatusCard
          title="Protected roles"
          value="3"
          meta="Admin, worker, client"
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
  const { session, currentUser, isAuthenticated, signIn, signOut } = useSession();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedUserId, setSelectedUserId] = useState(
    session?.userId ?? mvpSeed.users[0].id,
  );
  const selectedUser = useMemo(
    () => mvpSeed.users.find((user) => user.id === selectedUserId),
    [selectedUserId],
  );

  function handleSubmit(event) {
    event.preventDefault();
    const nextSession = signIn(selectedUserId);
    const nextPath = getSafePostLoginPath(
      searchParams.get("next"),
      nextSession.role,
    );
    navigate(nextPath, { replace: true });
  }

  function handleSignOut() {
    signOut();
    setSelectedUserId(mvpSeed.users[0].id);
  }

  return (
    <section className="page-stack">
      <p className="eyebrow">Local session</p>
      <h1>Choose a seed account to enter the MVP.</h1>
      <p className="lead">
        This is a local MVP login. It stores the selected seed account in
        localStorage so refresh keeps the same role.
      </p>

      {isAuthenticated ? (
        <div className="notice-panel">
          <strong>{currentUser.name} is signed in.</strong>
          <span>
            {getRoleLabel(currentUser.role)} session · {currentUser.email}
          </span>
          <div className="action-row compact-actions">
            <Link
              className="primary-link"
              to={getWorkspacePathForRole(currentUser.role)}
            >
              Open workspace
            </Link>
            <button className="secondary-button" type="button" onClick={handleSignOut}>
              Log out
            </button>
          </div>
        </div>
      ) : null}

      <form className="data-panel login-panel" onSubmit={handleSubmit}>
        <h2>Seed accounts</h2>
        <div className="account-grid" role="radiogroup" aria-label="Seed accounts">
          {mvpSeed.users.map((user) => (
            <label
              className={
                selectedUserId === user.id
                  ? "account-option is-selected"
                  : "account-option"
              }
              key={user.id}
            >
              <input
                checked={selectedUserId === user.id}
                name="seed-user"
                onChange={() => setSelectedUserId(user.id)}
                type="radio"
                value={user.id}
              />
              <span>
                <strong>{user.name}</strong>
                <small>{getRoleLabel(user.role)}</small>
                <small>{user.email}</small>
              </span>
            </label>
          ))}
        </div>

        <button className="primary-button" type="submit">
          Sign in as {selectedUser?.name ?? "selected user"}
        </button>
      </form>
    </section>
  );
}

export function WorkspaceRedirectScreen() {
  const { session, isAuthenticated } = useSession();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate replace to={`/auth?next=${encodeURIComponent(location.pathname)}`} />;
  }

  return <Navigate replace to={getWorkspacePathForRole(session.role)} />;
}

export function RequireRole({ role, children }) {
  const { session, isAuthenticated } = useSession();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate replace to={`/auth?next=${encodeURIComponent(location.pathname)}`} />;
  }

  if (session.role !== role) {
    return <Navigate replace to={getWorkspacePathForRole(session.role)} />;
  }

  return children;
}

export function RoleWorkspaceScreen({ role }) {
  const { currentUser } = useSession();
  const notes = roleNotes[role] ?? [];
  const visibleCards = getCardsForRole(
    mvpSeed.moduleCards,
    role,
    currentUser?.id,
  );

  return (
    <section className="page-stack">
      <p className="eyebrow">{role} workspace</p>
      <h1>{getRoleLabel(role)} workspace is protected.</h1>
      <p className="lead">
        You are viewing this route as {currentUser.name}. The visible ModuleCards
        are filtered by the signed-in role.
      </p>

      <ul className="check-list">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>

      <div className="status-grid compact-grid" aria-label={`${role} seed summary`}>
        <StatusCard
          title="Signed in user"
          value={currentUser.name}
          meta={currentUser.email}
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

function countAvailableActions(cards, role) {
  return cards.reduce(
    (total, card) => total + getAvailableTransitions(card, role).length,
    0,
  );
}
