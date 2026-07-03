const {
  closeSql,
  createSql,
  DATABASE_ENV_KEYS
} = require('../api/_lib/module-card-repository.cjs');

async function main() {
  const presentEnv = DATABASE_ENV_KEYS.filter((key) => Boolean(process.env[key]));
  if (!presentEnv.length) {
    throw new Error('No ModuleCard database environment variable is available.');
  }

  const sql = createSql(process.env);
  try {
    const rows = await sql`select 1 as ok`;
    const ok = Array.isArray(rows) && rows[0] && Number(rows[0].ok) === 1;
    if (!ok) throw new Error('Database connection check returned an unexpected result.');
    console.log(JSON.stringify({
      ok: true,
      envKeysPresent: presentEnv
    }));
  } finally {
    await closeSql(sql);
  }
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
