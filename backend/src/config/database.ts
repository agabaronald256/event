import { getSupabase } from './supabase';

const verifyConnection = async (): Promise<void> => {
  try {
    const supabase = getSupabase();
    const { error } = await supabase.from('users').select('id', { count: 'exact', head: true });
    if (error) throw error;
    console.log('Supabase connected and operational');
  } catch (error) {
    console.error('Supabase connection error:', (error as any).message || error);
    process.exit(1);
  }
};

export default verifyConnection;
