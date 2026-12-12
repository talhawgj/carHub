'use server';

import { revalidatePath } from 'next/cache';
import { createAdminSupabaseClient } from '@/lib/supabaseServer';
import { getErrorMessage, requireAuthenticatedUser } from '@/lib/server-auth';
import { requireOwnedInspectableListing } from '@/lib/inspection-rules';

export async function bookInspection(listingId: string, scheduledDate: string, timeSlot: string) {
  try {
    const user = await requireAuthenticatedUser();

    await requireOwnedInspectableListing(listingId, user.id);

    const adminSupabase = createAdminSupabaseClient();

    // A completed inspection-fee payment by this seller is required, and each
    // payment can only back one booking.
    const { data: payments } = await adminSupabase
      .from('payments')
      .select('id')
      .eq('user_id', user.id)
      .eq('listing_id', listingId)
      .eq('type', 'inspection_fee')
      .eq('status', 'completed')
      .limit(1);
    if (!payments?.length) {
      return { success: false, message: 'Inspection fee payment is required' };
    }
    const { count: openCount } = await adminSupabase
      .from('inspections')
      .select('id', { count: 'exact', head: true })
      .eq('listing_id', listingId)
      .in('status', ['pending', 'scheduled', 'in_progress']);
    if (openCount && openCount > 0) {
      return { success: false, message: 'An inspection is already booked for this listing' };
    }

    // Parse date & time slot
    const scheduledAt = new Date(scheduledDate);
    if (Number.isNaN(scheduledAt.getTime())) {
      return { success: false, message: 'A valid inspection date is required' };
    }
    if (timeSlot) {
      const parts = timeSlot.split(' ');
      const timeParts = parts[0]?.split(':') || ['10', '00'];
      let hours = parseInt(timeParts[0] || '10', 10);
      const minutes = parseInt(timeParts[1] || '0', 10);
      const period = parts[1] || 'AM';

      if (period === 'PM' && hours < 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;

      scheduledAt.setHours(hours, minutes, 0, 0);
    }

    // Insert inspection record
    const { data: inspection, error: inspectionError } = await adminSupabase
      .from('inspections')
      .insert({
        listing_id: listingId,
        scheduled_at: scheduledAt.toISOString(),
        status: 'scheduled',
        total_checkpoints: 200,
      })
      .select('id')
      .single();

    if (inspectionError) {
      console.error('Inspection booking error:', inspectionError);
      return { success: false, message: inspectionError.message };
    }

    // Update listing status
    await adminSupabase
      .from('listings')
      .update({ status: 'pending_inspection' })
      .eq('id', listingId)
      .eq('seller_id', user.id);

    // Create confirmation notification if user is logged in
    if (user?.id) {
      await adminSupabase.from('notifications').insert({
        user_id: user.id,
        title: 'Inspection Scheduled',
        body: `Your Autofy 200-point inspection has been scheduled for ${scheduledAt.toLocaleDateString()} at ${timeSlot}.`,
        type: 'inspection_scheduled',
      });
    }

    revalidatePath('/dashboard');
    revalidatePath('/admin/inspections');

    return { success: true, inspectionId: inspection.id };
  } catch (error: unknown) {
    console.error('Book inspection exception:', error);
    return { success: false, message: getErrorMessage(error, 'Failed to book inspection') };
  }
}
