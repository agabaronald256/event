import { db } from '../utils/db';
import { hashPassword } from '../utils/authTokens';

async function createOwner() {
  const existing = await db.findOne('users', { role: 'owner' });
  if (existing) {
    console.log('An owner account already exists; no changes made.');
    return;
  }

  const email = String(process.env.OWNER_EMAIL || '').trim().toLowerCase();
  const password = process.env.OWNER_PASSWORD || '';
  const firstName = process.env.OWNER_FIRST_NAME || 'Platform';
  const lastName = process.env.OWNER_LAST_NAME || 'Owner';
  if (!email || !password) throw new Error('No owner exists. Set OWNER_EMAIL and OWNER_PASSWORD to create the initial owner.');

  const passwordHash = await hashPassword(password);
  const user = await db.transaction(async client => {
    const result = await client.query(
      `INSERT INTO users (first_name, last_name, email, role, is_verified)
       VALUES ($1, $2, $3, 'owner', true)
       RETURNING id, email`,
      [firstName, lastName, email],
    );
    await client.query('INSERT INTO user_credentials (user_id, password_hash) VALUES ($1, $2)', [result.rows[0].id, passwordHash]);
    return result.rows[0];
  });
  console.log(`Created platform owner ${user.email}. Keep OWNER_PASSWORD private and remove it from the environment after setup.`);
}

createOwner()
  .catch(error => {
    console.error('Database setup failed:', error.message || error);
    process.exitCode = 1;
  })
  .finally(() => db.pool.end());
