import { useState } from "react";

import { getStatusLabel } from "../domain/module-card.model.mjs";
import { AppButton, DataPanel } from "../ui/index.js";
import { canAdminSendToClientReview } from "./module-card-actions.mjs";

export function AdminReviewModuleCardPanel({ card, currentUser, onSend }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const canSend = canAdminSendToClientReview(card);

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      const result = onSend({ note });
      setNote("");
      setSuccess(`${result.card.title} sent to client review.`);
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <DataPanel className="admin-review-panel">
      <div>
        <span className="card-kicker">Admin review</span>
        <h2>Send to client review</h2>
        <p className="panel-copy">
          {canSend
            ? `${currentUser.name} can send this ModuleCard to the client review queue.`
            : `Current status is ${getStatusLabel(card.status)}. Client review send is available only from admin review.`}
        </p>
      </div>

      {canSend ? (
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="form-field span-2">
            <span>Client note</span>
            <textarea
              onChange={(event) => setNote(event.target.value)}
              rows="3"
              value={note}
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}
          {success ? <p className="form-success">{success}</p> : null}

          <div className="form-actions">
            <AppButton type="submit">Send to client review</AppButton>
          </div>
        </form>
      ) : null}
    </DataPanel>
  );
}
