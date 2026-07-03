const {
  closeSql,
  createSql,
  listModuleCards,
  replaceModuleCards
} = require('./_lib/module-card-repository.cjs');

function sendJson(res, statusCode, body) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function sendError(res, error) {
  const statusCode = error.statusCode || 500;
  sendJson(res, statusCode, {
    ok: false,
    code: error.code || 'MODULE_CARD_API_ERROR',
    message: error.message || 'ModuleCard API failed.'
  });
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) return JSON.parse(req.body);

  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  let sql;
  try {
    sql = createSql();

    if (req.method === 'GET') {
      const cards = await listModuleCards(sql);
      sendJson(res, 200, { ok: true, source: 'postgres', cards });
      return;
    }

    if (req.method === 'PUT') {
      const body = await readJsonBody(req);
      const cards = await replaceModuleCards(sql, body.cards);
      sendJson(res, 200, { ok: true, source: 'postgres', saved: cards.length, cards });
      return;
    }

    sendJson(res, 405, {
      ok: false,
      code: 'METHOD_NOT_ALLOWED',
      message: 'Use GET to load ModuleCards or PUT to save them.'
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      error.code = 'INVALID_JSON';
      error.statusCode = 400;
    }
    sendError(res, error);
  } finally {
    await closeSql(sql);
  }
}

module.exports = handler;
module.exports._private = { readJsonBody, sendJson };
