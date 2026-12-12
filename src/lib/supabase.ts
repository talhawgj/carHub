import { createBrowserClient } from '@supabase/ssr';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

function getBrowserConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error('Supabase browser configuration is incomplete');
  }

  return { url, anonKey };
}

let browserClient: SupabaseClient<any> | null = null;

export const getSupabaseClient = () => {
  const { url, anonKey } = getBrowserConfig();
  if (typeof window === 'undefined') {
    return createClient<any>(url, anonKey);
  }

  if (!browserClient) {
    browserClient = createBrowserClient<any>(url, anonKey);
  }

  return browserClient;
};

export const supabase = {
  get instance() {
    return getSupabaseClient();
  },
};
