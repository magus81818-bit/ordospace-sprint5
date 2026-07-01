import { useState } from "react";

import { getStatusLabel } from "../domain/module-card.model.mjs";
import { AppButton, DataPanel } from "../ui/index.js";
import { canWorkerSubmitForAdminReview } from "./module-card-actions.mjs";

export function WorkerSubmitModuleCardPanel({ card, currentUser, onSubmit }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const canSubmit = canWorkerSubmitForAdminReview(card, currentUser.id);

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      const result = onSubmit({ note });
      setNote("");
      setSuccess(`${result.card.title} submitted for admin review.`);
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <DataPanel className="worker-submit-panel">
      <div>
        <span className="card-kicker">Worker submit</span>
        <h2>Submit for admin review</h2>
        <p className="panel-copy">
          {canSubmit
            ? "QC is ready. Send this ModuleCard to the admin review queue."
            : `Current status is ${getStatusLabel(card.status)}. Submit becomes available after QC is passed at 100%.`}
        </p>
      </div>

      {canSubmit ? (
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="form-field span-2">
            <span>Submission note</span>
            <textarea
              onChange={(event) => setNote(event.target.value)}
              rows="3"
              value={note}
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}
          {success ? <p className="form-success">{success}</p> : null}

          <div className="form-actions">
            <AppButton type="submit">Submit to admin review</AppButton>
          </div>
        </form>
      ) : null}
    </DataPanel>
  );
}
