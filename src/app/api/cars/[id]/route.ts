import { NextRequest, NextResponse } from 'next/server';
import { normalizeCarFromDb, parseAndValidateCarPrice, toCarDbPayload } from '@/lib/carTransform';
import { createServerSupabaseClient } from '@/lib/supabaseServer';
import { requireAuthenticatedUser } from '@/lib/server-auth';
import type { Database } from '@/types/supabase';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const supabase = await createServerSupabaseClient();

    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Car not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(normalizeCarFromDb(data));
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const user = await requireAuthenticatedUser();
    const supabase = await createServerSupabaseClient();
    const body = await request.json();

    if (body.price !== undefined && body.price !== null) {
      body.price = parseAndValidateCarPrice(body.price);
    }

    const dbPayload = toCarDbPayload(body) as Database['public']['Tables']['cars']['Update'];

    const { data, error } = await supabase
      .from('cars')
      .update(dbPayload)
      .eq('id', id)
      .eq('seller_id', user.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(normalizeCarFromDb(data));
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const user = await requireAuthenticatedUser();
    const supabase = await createServerSupabaseClient();

    const { error } = await supabase
      .from('cars')
      .delete()
      .eq('id', id)
      .eq('seller_id', user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
