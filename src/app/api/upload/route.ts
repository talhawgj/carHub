import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabaseServer';
import { requireAuthenticatedUser } from '@/lib/server-auth';

import { matchesImageSignature } from '@/lib/image-signature';

const BUCKET_NAME = process.env.NEXT_PUBLIC_STORAGE_BUCKET || 'car-images';

export async function POST(request: NextRequest) {
  try {
    await requireAuthenticatedUser();
    const supabase = await createServerSupabaseClient();
    const formData = await request.formData();
    const file = formData.get('file');
    const carId = formData.get('carId') as string;

    if (!(file instanceof File) || !carId || !/^[A-Za-z0-9_-]{1,64}$/.test(carId)) {
      return NextResponse.json(
        { error: 'Missing file or carId' },
        { status: 400 }
      );
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'Only JPG, PNG, or WebP images up to 10 MB are allowed' }, { status: 400 });
    }

    const fileName = `${crypto.randomUUID()}.${file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1]}`;
    const filePath = `${carId}/${fileName}`;
    const buffer = await file.arrayBuffer();
    if (!matchesImageSignature(new Uint8Array(buffer), file.type)) {
      return NextResponse.json({ error: 'File content does not match its image type' }, { status: 400 });
    }

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, buffer, {
        contentType: file.type,
        cacheControl: '3600',
      });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Get public URL
    const { data } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    return NextResponse.json(
      { url: data.publicUrl, filePath },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
