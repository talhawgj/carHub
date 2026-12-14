import { createClient } from '@supabase/supabase-js';
import { DEFAULT_THEME_ID, HEX_RE, THEMES } from '@/lib/theme';

export interface SiteSettings {
  logoUrl: string | null;
  faviconUrl: string | null;
  themeId: string;
  accentColor: string | null;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  logoUrl: null,
  faviconUrl: null,
  themeId: DEFAULT_THEME_ID,
  accentColor: null,
};

/**
 * Reads the single settings row with the anon key (no cookies, so pages stay
 * static). Saving calls revalidatePath('/', 'layout') to refresh it.
 * Falls back to defaults if the table is missing or the DB is unreachable.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return DEFAULT_SETTINGS;
    const { data, error } = await createClient(url, key, { auth: { persistSession: false } })
      .from('site_settings')
      .select('logo_url, favicon_url, theme_id, accent_color')
      .eq('id', 1)
      .maybeSingle();
    if (error || !data) return DEFAULT_SETTINGS;
    return {
      logoUrl: data.logo_url || null,
      faviconUrl: data.favicon_url || null,
      themeId: THEMES.some((t) => t.id === data.theme_id) ? data.theme_id : DEFAULT_THEME_ID,
      accentColor: data.accent_color && HEX_RE.test(data.accent_color) ? data.accent_color : null,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}
