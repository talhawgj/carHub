import { createServerSupabaseClient } from '@/lib/supabaseServer';
import type { UserRole } from '@/types';

export async function getAuthenticatedUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw new Error('Unable to verify the current session');
  }

  return user;
}

export async function requireAuthenticatedUser() {
  const user = await getAuthenticatedUser();
  if (!user) {
    throw new Error('You must be signed in to perform this action');
  }
  return user;
}

export async function requireRole(roles: UserRole[]) {
  const user = await requireAuthenticatedUser();
  // Role comes from the profiles table (protected by RLS + trigger), never from
  // user_metadata, which users can edit themselves.
  const supabase = await createServerSupabaseClient();
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();
  const role = profile?.role;

  if (typeof role !== 'string' || !roles.includes(role as UserRole)) {
    throw new Error('You are not authorized to perform this action');
  }

  return user;
}

export function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}
