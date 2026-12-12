import { NextRequest, NextResponse } from 'next/server';
import { normalizeCarsFromDb, normalizeCarFromDb, parseAndValidateCarPrice, toCarDbPayload } from '@/lib/carTransform';
import { createServerSupabaseClient } from '@/lib/supabaseServer';
import { requireAuthenticatedUser } from '@/lib/server-auth';
import type { Database } from '@/types/supabase';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const searchParams = request.nextUrl.searchParams;
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '20', 10) || 20, 1), 50);
    const offset = Math.min(Math.max(parseInt(searchParams.get('offset') || '0', 10) || 0, 0), 10000);

    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .eq('is_available', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(normalizeCarsFromDb(data));
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    const supabase = await createServerSupabaseClient();
    const body = await request.json();

    // Validate required fields
    if (!body.title || body.price === undefined || body.price === null) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    body.price = parseAndValidateCarPrice(body.price);

    const dbPayload = {
      ...toCarDbPayload(body),
      seller_id: user.id,
    } as Database['public']['Tables']['cars']['Insert'];

    const { data, error } = await supabase
      .from('cars')
      .insert([dbPayload])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(normalizeCarFromDb(data), { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
