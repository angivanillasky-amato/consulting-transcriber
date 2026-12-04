import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isPublicPath } from "@/lib/auth-rules";
import { getSupabasePublicConfig } from "@/lib/supabase/config";

/**
 * Runs before every page: refreshes the Supabase session cookies and sends
 * visitors without a session to the login page. This is a first barrier only;
 * pages and actions still check the user with `requireAllowedUser()`.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  // Anti-caching headers Supabase asks for whenever auth cookies change.
  const authCacheHeaders: Record<string, string> = {};
  const { url, publishableKey } = getSupabasePublicConfig();

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.assign(authCacheHeaders, headers);
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // Validates the token (and refreshes it if needed). Do not run code between
  // client creation and this call.
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims);
  const { pathname, search } = request.nextUrl;

  if (!isSignedIn && !isPublicPath(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    const redirect = NextResponse.redirect(loginUrl);
    // Keep any refreshed/cleared auth cookies (and their anti-caching headers) on the redirect.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    Object.entries(authCacheHeaders).forEach(([key, value]) => redirect.headers.set(key, value));
    return redirect;
  }

  return response;
}

export const config = {
  matcher: [
    // Every path except Next.js assets and static files.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
