const postgres = require('postgres');

const DATABASE_ENV_KEYS = ['POSTGRES_URL', 'POSTGRES_URL_NON_POOLING', 'DATABASE_URL'];
const VALID_STATUSES = new Set(['pending', 'in_progress', 'review', 'done', 'approved', 'revision']);

function getDatabaseUrl(env = process.env) {
  return DATABASE_ENV_KEYS.map((key) => env[key]).find(Boolean) || '';
}

function createDatabaseNotConfiguredError() {
  const error = new Error('ModuleCard database is not configured. Connect a Vercel Postgres-compatible store and expose POSTGRES_URL or DATABASE_URL.');
  error.code = 'DATABASE_NOT_CONFIGURED';
  error.statusCode = 503;
  return error;
}

function createSql(env = process.env) {
  const url = getDatabaseUrl(env);
  if (!url) throw createDatabaseNotConfiguredError();
  return postgres(url, {
    max: 1,
    idle_timeout: 20,
    connect_timeout: 10,
    ssl: 'require',
    onnotice: function(){}
  });
}

async function ensureSchema(sql) {
  await sql`
    create table if not exists ordo_module_cards (
      id text primary key,
      project_id text not null,
      status text not null,
      card jsonb not null,
      updated_at timestamptz not null default now()
    )
  `;
  await sql`
    create index if not exists ordo_module_cards_project_status_idx
    on ordo_module_cards (project_id, status)
  `;
}

function normalizeCard(card) {
  const next = Object.assign({}, card);
  next.attachments = Array.isArray(next.attachments) ? next.attachments : [];
  next.comments = Array.isArray(next.comments) ? next.comments : [];
  next.qcChecklist = Array.isArray(next.qcChecklist) ? next.qcChecklist : [];
  next.workLogs = Array.isArray(next.workLogs) ? next.workLogs : [];
  next.revisionCount = Number.isFinite(Number(next.revisionCount)) ? Number(next.revisionCount) : 0;
  if (!VALID_STATUSES.has(next.status)) next.status = 'pending';
  return next;
}

function validateModuleCards(cards) {
  if (!Array.isArray(cards)) {
    return { ok: false, message: 'cards must be an array.' };
  }

  const ids = new Set();
  for (const rawCard of cards) {
    if (!rawCard || typeof rawCard !== 'object') {
      return { ok: false, message: 'Each card must be an object.' };
    }
    const card = normalizeCard(rawCard);
    if (!card.id || !card.projectId || !card.module) {
      return { ok: false, message: 'Each card needs id, projectId, and module.' };
    }
    if (ids.has(card.id)) {
      return { ok: false, message: `Duplicate card id: ${card.id}` };
    }
    ids.add(card.id);
  }

  return { ok: true, cards: cards.map(normalizeCard) };
}

async function listModuleCards(sql) {
  await ensureSchema(sql);
  const rows = await sql`
    select card
    from ordo_module_cards
    order by project_id asc, id asc
  `;
  return rows.map((row) => normalizeCard(row.card));
}

async function replaceModuleCards(sql, cards) {
  const validation = validateModuleCards(cards);
  if (!validation.ok) {
    const error = new Error(validation.message);
    error.code = 'INVALID_MODULE_CARDS';
    error.statusCode = 400;
    throw error;
  }

  await ensureSchema(sql);
  await sql.begin(async (tx) => {
    await tx`delete from ordo_module_cards`;
    for (const card of validation.cards) {
      await tx`
        insert into ordo_module_cards (id, project_id, status, card, updated_at)
        values (${card.id}, ${card.projectId}, ${card.status}, ${tx.json(card)}, now())
        on conflict (id) do update set
          project_id = excluded.project_id,
          status = excluded.status,
          card = excluded.card,
          updated_at = now()
      `;
    }
  });

  return validation.cards;
}

async function closeSql(sql) {
  if (sql && typeof sql.end === 'function') await sql.end({ timeout: 5 });
}

module.exports = {
  DATABASE_ENV_KEYS,
  VALID_STATUSES,
  closeSql,
  createDatabaseNotConfiguredError,
  createSql,
  ensureSchema,
  getDatabaseUrl,
  listModuleCards,
  replaceModuleCards,
  validateModuleCards
};
