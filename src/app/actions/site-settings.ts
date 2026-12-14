'use server';

import { revalidatePath } from 'next/cache';
import { createAdminSupabaseClient } from '@/lib/supabaseServer';
import { getErrorMessage, requireRole } from '@/lib/server-auth';
import { HEX_RE, THEMES } from '@/lib/theme';

export async function saveTheme(themeId: string, accentColor: string | null) {
  try {
    await requireRole(['admin']);
    if (!THEMES.some((t) => t.id === themeId)) return { success: false, message: 'Unknown theme' };
    if (accentColor && !HEX_RE.test(accentColor)) return { success: false, message: 'Accent must be a #rrggbb colour' };

    const { error } = await createAdminSupabaseClient()
      .from('site_settings')
      .upsert({ id: 1, theme_id: themeId, accent_color: accentColor || null, updated_at: new Date().toISOString() });
    if (error) return { success: false, message: error.message };

    revalidatePath('/', 'layout');
    return { success: true };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error, 'Could not save theme') };
  }
}

export async function removeBrandAsset(kind: 'logo' | 'favicon') {
  try {
    await requireRole(['admin']);
    if (kind !== 'logo' && kind !== 'favicon') return { success: false, message: 'Invalid asset' };
    const column = kind === 'logo' ? 'logo_url' : 'favicon_url';
    const { error } = await createAdminSupabaseClient()
      .from('site_settings')
      .upsert({ id: 1, [column]: null, updated_at: new Date().toISOString() });
    if (error) return { success: false, message: error.message };
    revalidatePath('/', 'layout');
    return { success: true };
  } catch (error: unknown) {
    return { success: false, message: getErrorMessage(error, 'Could not remove image') };
  }
}
