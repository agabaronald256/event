import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../types/database';
import { getLogger } from '../utils/logger';

const log = getLogger('supabase.ts');

let supabase: SupabaseClient<Database> | null = null;

export const getSupabase = (): SupabaseClient<Database> => {
  if (supabase) return supabase;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    log.error(
      'Missing Supabase environment variables. ' +
      'Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your .env file.'
    );
    process.exit(1);
  }

  supabase = createClient<Database>(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  log.info('Supabase client initialized');
  return supabase;
};

export const getSupabaseAnon = (): SupabaseClient<Database> => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    log.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY');
    process.exit(1);
  }

  return createClient<Database>(url, key);
};
