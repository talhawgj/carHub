'use server';

import { revalidatePath } from 'next/cache';
import { createAdminSupabaseClient } from '@/lib/supabaseServer';
import { getErrorMessage, requireAuthenticatedUser } from '@/lib/server-auth';
import { z } from 'zod';

const listingInputSchema = z.object({
  make: z.string().trim().min(1, 'Make is required').max(40),
  model: z.string().trim().min(1, 'Model is required').max(60),
  year: z.coerce.number().min(1950).max(new Date().getFullYear() + 1),
  variant: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  mileage: z.coerce.number().min(0).default(0),
  condition: z.string().default('used'),
  fuelType: z.string().default('gasoline'),
  transmission: z.string().default('automatic'),
  color: z.string().optional(),
  category: z.string().default('sedan'),
  description: z.string().optional(),
  demandPrice: z.coerce.number().min(0, 'Demand price is required'),
  reservePrice: z.coerce.number().min(0).optional(),
  saleType: z.enum(['auction', 'direct']).default('auction'),
  images: z.array(z.string().url().max(1000)).max(20).default([]),
});

export async function createListing(data: unknown) {
  try {
    const user = await requireAuthenticatedUser();

    const validated = listingInputSchema.safeParse(data);
    if (!validated.success) {
      const msg =
        validated.error.issues?.[0]?.message ||
        'Validation error';
      return { success: false, message: msg };
    }

    const d = validated.data;
    const adminSupabase = createAdminSupabaseClient();

    // 1. Resolve or Insert Make
    let makeId: string | null = null;
    const { data: existingMake } = await adminSupabase
      .from('makes')
      .select('id')
      .ilike('name', d.make)
      .maybeSingle();

    if (existingMake) {
      makeId = existingMake.id;
    } else {
      const { data: newMake } = await adminSupabase
        .from('makes')
        .insert({ name: d.make, slug: d.make.toLowerCase().replace(/[^a-z0-9]+/g, '-') })
        .select('id')
        .single();
      if (newMake) makeId = newMake.id;
    }

    // 2. Resolve or Insert Model
    let modelId: string | null = null;
    if (makeId) {
      const { data: existingModel } = await adminSupabase
        .from('models')
        .select('id')
        .ilike('name', d.model)
        .eq('make_id', makeId)
        .maybeSingle();

      if (existingModel) {
        modelId = existingModel.id;
      } else {
        const { data: newModel } = await adminSupabase
          .from('models')
          .insert({
            name: d.model,
            slug: d.model.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            make_id: makeId,
          })
          .select('id')
          .single();
        if (newModel) modelId = newModel.id;
      }
    }

    // 3. Generate unique slug
    const cleanVariant = (d.variant || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const slug = `${d.make.toLowerCase()}-${d.model.toLowerCase()}-${cleanVariant ? cleanVariant + '-' : ''}${d.year}-${Date.now().toString().slice(-6)}`;

    // 4. Insert into unified listings table
    const { data: listing, error: listingError } = await adminSupabase
      .from('listings')
      .insert({
        seller_id: user.id,
        make_id: makeId,
        model_id: modelId,
        title: `${d.year} ${d.make} ${d.model} ${d.variant || ''}`.trim(),
        year: d.year,
        variant: d.variant || '',
        city: d.city,
        mileage: d.mileage,
        condition: d.condition,
        fuel_type: d.fuelType,
        transmission: d.transmission,
        color: d.color || '',
        category: d.category,
        description: d.description || '',
        sale_type: d.saleType,
        demand_price: d.demandPrice,
        reserve_price: d.reservePrice || d.demandPrice,
        status: 'draft',
        slug,
        images: d.images,
        is_available: true,
      })
      .select('id, slug')
      .single();

    if (listingError) {
      console.error('Listing insert error:', listingError);
      return { success: false, message: listingError.message };
    }

    revalidatePath('/dashboard');
    revalidatePath('/dashboard/garage');
    revalidatePath('/auctions');
    revalidatePath('/cars');

    return { success: true, listingId: listing.id, slug: listing.slug };
  } catch (error: unknown) {
    console.error('Create listing exception:', error);
    return { success: false, message: getErrorMessage(error, 'Failed to create listing') };
  }
}
