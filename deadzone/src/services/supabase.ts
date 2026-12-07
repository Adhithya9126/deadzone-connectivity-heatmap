import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const isValidUrl = (url: string | undefined): boolean => {
  if (!url || url.includes('your_') || url.includes('_here')) return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const isSupabaseConfigured = Boolean(
  isValidUrl(supabaseUrl) &&
    supabaseAnonKey &&
    !supabaseAnonKey.includes('your_') &&
    !supabaseAnonKey.includes('_here')
);

if (!isSupabaseConfigured) {
  console.warn(
    'Supabase configuration missing or invalid. Running in local demo mode. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env to enable cloud sync.'
  );
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : createClient('https://placeholder.supabase.co', 'placeholder-key');
