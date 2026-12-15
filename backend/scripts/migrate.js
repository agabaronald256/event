require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 1,
    connectionTimeoutMillis: 10000,
    ...(process.env.PGSSL === 'true' ? { ssl: { rejectUnauthorized: true } } : {}),
  });
  try {
    const client = await pool.connect();
    try {
      await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
        version TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`);
      const directory = path.join(__dirname, '..', 'migrations');
      const migrations = fs.readdirSync(directory).filter(file => /^\d+_.*\.sql$/.test(file)).sort();
      for (const file of migrations) {
        const applied = await client.query('SELECT 1 FROM schema_migrations WHERE version = $1', [file]);
        if (applied.rowCount) continue;
        await client.query('BEGIN');
        try {
          const sql = fs.readFileSync(path.join(directory, file), 'utf8');
          if (sql.trim()) await client.query(sql);
          await client.query('INSERT INTO schema_migrations (version) VALUES ($1)', [file]);
          await client.query('COMMIT');
          console.log(`Applied ${file}`);
        } catch (error) {
          await client.query('ROLLBACK');
          throw new Error(`Migration ${file} failed: ${error.message}`);
        }
      }
    } finally {
      client.release();
    }
  } finally {
    await pool.end();
  }
}

main().catch(error => {
  console.error(error.message || error);
  process.exitCode = 1;
});
