'use server';

import { createAdminSupabaseClient } from '@/lib/supabaseServer';
import { matchesImageSignature } from '@/lib/image-signature';
import { getErrorMessage, requireAuthenticatedUser } from '@/lib/server-auth';

export async function uploadImage(formData: FormData) {
  try {
    await requireAuthenticatedUser();
    const adminSupabase = createAdminSupabaseClient();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return { success: false, message: 'No file provided' };
    }

    const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    if (!allowedTypes.has(file.type) || file.size > 10 * 1024 * 1024) {
      return { success: false, message: 'Only JPG, PNG, or WebP images up to 10 MB are allowed' };
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!matchesImageSignature(bytes, file.type)) {
      return { success: false, message: 'File content does not match its image type' };
    }

    const bucketName = process.env.NEXT_PUBLIC_STORAGE_BUCKET || 'vehicle-images';
    const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.split('/')[1];
    const filePath = `cars/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await adminSupabase.storage
      .from(bucketName)
      .upload(filePath, bytes, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      return { success: false, message: uploadError.message };
    }

    const { data } = adminSupabase.storage.from(bucketName).getPublicUrl(filePath);
    return { success: true, url: data.publicUrl };
  } catch (error: unknown) {
    console.error('Upload failed:', error);
    return { success: false, message: getErrorMessage(error, 'Image upload failed') };
  }
}
