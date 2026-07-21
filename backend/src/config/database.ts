import { getLogger } from '../utils/logger';
import { getSupabase } from './supabase';

const log = getLogger('database.ts');

const verifyConnection = async (): Promise<void> => {
  try {
    const supabase = getSupabase();
    const { error } = await supabase.from('users').select('id', { count: 'exact', head: true });
    if (error) throw error;
    log.info('Supabase connected and operational');
  } catch (error) {
    log.error('Supabase connection error', { error: (error as any).message || error });
    process.exit(1);
  }
};

export default verifyConnection;
