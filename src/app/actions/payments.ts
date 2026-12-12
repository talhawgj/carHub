'use server';

import { createAdminSupabaseClient } from '@/lib/supabaseServer';
import { getErrorMessage, requireAuthenticatedUser } from '@/lib/server-auth';
import { INSPECTION_FEE, requireOwnedInspectableListing, uuidSchema } from '@/lib/inspection-rules';

export async function createInspectionCheckoutSession(
  listingId: string,
  scheduledDate: string,
  timeSlot: string,
  _clientAmount?: number // ignored: the fee is fixed on the server
) {
  try {
    const user = await requireAuthenticatedUser();
    await requireOwnedInspectableListing(listingId, user.id);

    const adminSupabase = createAdminSupabaseClient();

    // Log pending payment record
    const { data: payment, error } = await adminSupabase
      .from('payments')
      .insert({
        user_id: user.id,
        listing_id: listingId,
        amount: INSPECTION_FEE,
        type: 'inspection_fee',
        status: 'pending',
        gateway: 'mock_gateway',
      })
      .select('id')
      .single();

    if (error) {
      console.error('Payment creation error:', error);
      return { success: false, message: error.message };
    }

    const encodedDate = encodeURIComponent(scheduledDate);
    const encodedTime = encodeURIComponent(timeSlot);
    const mockCheckoutUrl = `/car-inspection/success?payment_id=${payment.id}&listing_id=${listingId}&date=${encodedDate}&time=${encodedTime}`;

    return { success: true, url: mockCheckoutUrl, paymentId: payment.id };
  } catch (error: unknown) {
    console.error('Payment checkout session error:', error);
    return { success: false, message: getErrorMessage(error, 'Payment initiation failed') };
  }
}

export async function confirmMockPayment(paymentId: string) {
  try {
    const user = await requireAuthenticatedUser();

    // There is no real gateway yet. Completing payments without one is only
    // allowed in development or when explicitly enabled.
    const mockAllowed =
      process.env.NODE_ENV !== 'production' || process.env.ALLOW_MOCK_PAYMENTS === 'true';
    if (!mockAllowed) {
      return { success: false, message: 'Online payments are not enabled yet' };
    }
    if (!uuidSchema.safeParse(paymentId).success) {
      return { success: false, message: 'Invalid payment' };
    }

    const adminSupabase = createAdminSupabaseClient();

    const { error } = await adminSupabase
      .from('payments')
      .update({
        status: 'completed',
        paid_at: new Date().toISOString(),
      })
      .eq('id', paymentId)
      .eq('user_id', user.id)
      .eq('status', 'pending');

    if (error) {
      return { success: false, message: error.message };
    }

    return { success: true };
  } catch (error: unknown) {
    console.error('Payment confirmation error:', error);
    return { success: false, message: getErrorMessage(error, 'Payment confirmation failed') };
  }
}
