const fs = require('fs');
const path = require('path');
const { pool } = require('./pool');

async function initDb() {
  if (!process.env.DATABASE_URL) {
    console.warn('⚠️  DATABASE_URL is not set. Skipping PostgreSQL schema initialization.');
    return false;
  }

  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  const client = await pool.connect();
  try {
    await client.query(sql);
    const { rows } = await client.query('SELECT PostGIS_Version() AS version');
    console.log(`✅ PostgreSQL + PostGIS Connected & Schema Ready (PostGIS ${rows[0].version})`);
    return true;
  } finally {
    client.release();
  }
}

if (require.main === module) {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
  initDb()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Failed to initialize PostgreSQL schema:', err);
      process.exit(1);
    });
}

module.exports = { initDb };
