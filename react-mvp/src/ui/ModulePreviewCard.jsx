import {
  getAvailableTransitions,
  getLifecycleStepForStatus,
  getStatusLabel,
} from "../domain/module-card.model.mjs";

export function ModulePreviewCard({ card, role }) {
  const lifecycleStep = getLifecycleStepForStatus(card.status);
  const transitions = getAvailableTransitions(card, role);

  return (
    <article className="module-preview">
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
}
