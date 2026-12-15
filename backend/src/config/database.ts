import { getLogger } from '../utils/logger';
import { db } from '../utils/db';

const log = getLogger('database.ts');

const verifyConnection = async (): Promise<void> => {
  try {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required for PostgreSQL connection');
    await db.query('SELECT 1 FROM users LIMIT 1');
    log.info('PostgreSQL connected and operational');
  } catch (error) {
    log.error('PostgreSQL connection error', { error: (error as any).message || error });
    process.exit(1);
  }
};

export default verifyConnection;
