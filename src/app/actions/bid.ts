'use server';

import { revalidatePath } from 'next/cache';
import { createServerSupabaseClient } from '@/lib/supabaseServer';
import { getErrorMessage, requireAuthenticatedUser } from '@/lib/server-auth';
import { z } from 'zod';

const bidSchema = z.object({
  auctionId: z.string().uuid({ message: 'Invalid auction ID' }),
  amount: z.number().positive({ message: 'Bid amount must be greater than zero' }),
});

export async function placeBid(auctionId: string, amount: number) {
  try {
    await requireAuthenticatedUser();

    const validation = bidSchema.safeParse({ auctionId, amount: Number(amount) });
    if (!validation.success) {
      const errorMsg =
        validation.error.issues?.[0]?.message ||
        'Invalid bid parameters';
      return { success: false, message: errorMsg };
    }

    // Use the caller's session so auth.uid() resolves inside the RPC.
    const supabase = await createServerSupabaseClient();

    const { data: rpcData, error: rpcError } = await supabase.rpc('place_bid_atomic', {
      p_auction_id: auctionId,
      p_amount: validation.data.amount,
    });

    if (rpcError || !rpcData) {
      throw new Error(rpcError?.message || 'Atomic bid operation failed');
    }

    const result = typeof rpcData === 'string' ? JSON.parse(rpcData) : rpcData;
    if (!result.success) {
      return { success: false, message: result.message || 'Bid rejected' };
    }

    revalidatePath(`/auctions`);
    revalidatePath(`/dashboard`);
    revalidatePath(`/buyer-dashboard`);

    return { success: true, data: result };
  } catch (error: unknown) {
    console.error('Error placing bid:', error);
    return { success: false, message: getErrorMessage(error, 'Failed to place bid') };
  }
}
