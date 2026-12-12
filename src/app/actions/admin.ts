'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabaseClient } from '@/lib/supabaseServer';
import { getErrorMessage, requireRole } from '@/lib/server-auth';
import { z } from 'zod';

const publishSchema = z.object({
  inspectionId: z.string().uuid(),
  listingId: z.string().uuid(),
  score: z.number().min(0).max(100),
  durationDays: z.number().int().min(1).max(30),
  photoUrls: z.array(z.string().url()),
});

export async function publishAuction(
  inspectionId: string,
  listingId: string,
  score: number,
  durationDays: number,
  photoUrls: string[]
) {
  try {
    await requireRole(['admin', 'inspector']);
    const input = publishSchema.parse({ inspectionId, listingId, score, durationDays, photoUrls });
    const supabase = await createServerSupabaseClient();

    const { data: rpcData, error: rpcError } = await supabase.rpc(
      'publish_inspection_and_auction',
      {
        p_inspection_id: input.inspectionId,
        p_listing_id: input.listingId,
        p_score: input.score,
        p_duration_days: input.durationDays,
        p_photo_urls: input.photoUrls,
      }
    );

    if (rpcError || !rpcData) {
      throw new Error(rpcError?.message || 'Auction publication failed');
    }

    revalidatePath('/admin');
    revalidatePath('/admin/inspections');
    revalidatePath('/auctions');
    revalidatePath('/dashboard');

    return { success: true, data: rpcData };
  } catch (error: unknown) {
    console.error('Failed to publish auction:', error);
    return { success: false, message: getErrorMessage(error, 'Failed to publish auction') };
  }
}
