import {
  ACTIVITY_TYPES,
  MODULE_STATUS,
  PRIORITIES,
  QC_STATUS,
} from "../domain/module-card.model.mjs";

const DEFAULT_PROJECT = Object.freeze({
  id: "project-commerce",
  name: "Commerce rebuild",
});

export function buildAssignedModuleCard({
  clientId,
  createdBy,
  input,
  nextNumber,
  now = new Date(),
  project = DEFAULT_PROJECT,
}) {
  assertValue(createdBy, "createdBy");
  assertValue(clientId, "clientId");
  assertValue(nextNumber, "nextNumber");

  const title = cleanText(input.title);
  const summary = cleanText(input.summary);
  const phase = cleanText(input.phase);
  const assigneeId = cleanText(input.assigneeId);
  const dueDate = cleanText(input.dueDate);
  const deliverable = cleanText(input.deliverable);
  const priority = PRIORITIES.includes(input.priority)
    ? input.priority
    : "normal";
  const estimateHours = Number(input.estimateHours);

  assertValue(title, "title");
  assertValue(summary, "summary");
  assertValue(phase, "phase");
  assertValue(assigneeId, "assigneeId");
  assertDate(dueDate);
  assertValue(deliverable, "deliverable");

  if (!Number.isFinite(estimateHours) || estimateHours <= 0) {
    throw new Error("estimateHours must be greater than 0");
  }

  const sequence = String(nextNumber).padStart(3, "0");
  const cardId = `card-local-${sequence}`;
  const activityId = `event-local-${sequence}`;
  const timestamp = now.toISOString();

  const card = {
    id: cardId,
    projectId: project.id,
    projectName: project.name,
    title,
    summary,
    status: MODULE_STATUS.ASSIGNED,
    priority,
    clientId,
    assigneeId,
    createdBy,
    phase,
    dueDate,
    estimateHours,
    loggedHours: 0,
    progress: 0,
    qcStatus: QC_STATUS.NOT_STARTED,
    deliverables: [deliverable],
    tags: [phase.toLowerCase()],
    revisionCount: 0,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  const activity = {
    id: activityId,
    cardId,
    actorId: createdBy,
    type: ACTIVITY_TYPES.ASSIGNED,
    fromStatus: MODULE_STATUS.DRAFT,
    toStatus: MODULE_STATUS.ASSIGNED,
    message: `Admin created and assigned ${title}.`,
    createdAt: timestamp,
  };

  return { activity, card };
}

export function getNextLocalCardNumber(cards) {
  return cards.length + 1;
}

function cleanText(value) {
  return String(value ?? "").trim();
}

function assertValue(value, label) {
  if (!value) {
    throw new Error(`${label} is required`);
  }
}

function assertDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("dueDate must use YYYY-MM-DD");
  }
}
