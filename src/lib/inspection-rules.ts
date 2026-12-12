import { z } from 'zod';
import { createAdminSupabaseClient } from '@/lib/supabaseServer';

/** Fixed server-side price (PKR). Never accept this from the client. */
export const INSPECTION_FEE = 5000;

export const uuidSchema = z.string().uuid();

/**
 * Returns the listing only if it belongs to `userId` and can still be inspected.
 * Throws a user-safe error otherwise.
 */
export async function requireOwnedInspectableListing(listingId: string, userId: string) {
  if (!uuidSchema.safeParse(listingId).success) {
    throw new Error('Invalid listing');
  }
  const admin = createAdminSupabaseClient();
  const { data: listing } = await admin
    .from('listings')
    .select('id, seller_id, status')
    .eq('id', listingId)
    .maybeSingle();

  // Same message for missing and foreign listings so IDs cannot be probed.
  if (!listing || listing.seller_id !== userId) {
    throw new Error('Listing not found');
  }
  if (!['draft', 'pending_inspection'].includes(listing.status)) {
    throw new Error('This listing can no longer be inspected');
  }
  return listing;
}
