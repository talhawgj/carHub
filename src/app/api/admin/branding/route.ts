import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createAdminSupabaseClient } from '@/lib/supabaseServer';
import { requireRole } from '@/lib/server-auth';
import { matchesImageSignature } from '@/lib/image-signature';

const BUCKET = process.env.NEXT_PUBLIC_STORAGE_BUCKET || 'vehicle-images';
const LIMITS = { logo: 2 * 1024 * 1024, favicon: 512 * 1024 } as const;

/** Admin-only upload of the site logo or favicon (PNG/JPG/WebP; SVG is refused on purpose). */
export async function POST(request: NextRequest) {
  try {
    await requireRole(['admin']);
  } catch {
    return NextResponse.json({ error: 'Admins only' }, { status: 403 });
  }

  try {
    const form = await request.formData();
    const kind = form.get('kind');
    const file = form.get('file');
    if ((kind !== 'logo' && kind !== 'favicon') || !(file instanceof File)) {
      return NextResponse.json({ error: 'Missing file or kind' }, { status: 400 });
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return NextResponse.json({ error: 'Only PNG, JPG or WebP images are allowed' }, { status: 400 });
    }
    if (file.size > LIMITS[kind]) {
      return NextResponse.json({ error: `File too large (max ${LIMITS[kind] / 1024} KB)` }, { status: 400 });
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!matchesImageSignature(bytes, file.type)) {
      return NextResponse.json({ error: 'File content does not match its image type' }, { status: 400 });
    }

    const ext = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1];
    const path = `branding/${kind}-${crypto.randomUUID()}.${ext}`;
    const admin = createAdminSupabaseClient();
    const { error: upErr } = await admin.storage
      .from(BUCKET)
      .upload(path, bytes, { contentType: file.type, cacheControl: '31536000', upsert: false });
    if (upErr) return NextResponse.json({ error: upErr.message }, { status: 400 });

    const url = admin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    const { error } = await admin
      .from('site_settings')
      .upsert({ id: 1, [kind === 'logo' ? 'logo_url' : 'favicon_url']: url, updated_at: new Date().toISOString() });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    revalidatePath('/', 'layout');
    return NextResponse.json({ url }, { status: 201 });
  } catch (err) {
    console.error('Branding upload failed:', err);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
