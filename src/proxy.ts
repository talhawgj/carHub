import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

/**
 * CarMandi Auth Proxy (Next.js 16)
 *
 * Performs optimistic auth checks at the edge to redirect unauthenticated
 * users away from protected routes. The real auth enforcement happens in
 * the layout components (client-side) and Server Actions (SSR session).
 *
 * Note: Proxy is renamed from "Middleware" in Next.js 16 and lives in
 * src/proxy.ts or src/middleware.ts (both are supported for backwards compat).
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Build a response we can attach cookie mutations to
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // If env vars are missing, skip auth check (dev without .env)
  if (!supabaseUrl || !supabaseAnonKey) {
    return response;
  }

  // Create a Supabase client that can read/write the session cookies
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Refresh session — this also refreshes the access token if expired
  // getUser() verifies the token with Supabase (getSession() only reads the cookie).
  const { data: { user } } = await supabase.auth.getUser();
  const session = user;

  // --- Protected routes ---
  const isDashboard = pathname.startsWith('/dashboard') || pathname.startsWith('/buyer-dashboard');
  const isAdmin = pathname.startsWith('/admin') && pathname !== '/admin-login';

  if (isDashboard && !session) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirectTo', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAdmin) {
    let allowed = false;
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();
      allowed = profile?.role === 'admin' || profile?.role === 'inspector';
    }
    if (!allowed) {
      return NextResponse.redirect(new URL('/admin-login', request.url));
    }
  }

  // --- Auth routes: redirect logged-in users away ---
  const isAuthRoute = pathname === '/login' || pathname === '/signup' || pathname === '/admin-login';
  if (isAuthRoute && session) {
    // Redirect admins to /admin, everyone else to /dashboard
    const dest = pathname === '/admin-login' ? '/admin' : '/dashboard';
    return NextResponse.redirect(new URL(dest, request.url));
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - public files (images, etc.)
     * - API routes
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$|api/).*)',
  ],
};

