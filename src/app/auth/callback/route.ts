import { NextResponse, type NextRequest } from "next/server";
import { getSafeRedirectPath } from "@/lib/auth-rules";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Google sends the user back here; the one-time code is exchanged for a session cookie. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const nextPath = getSafeRedirectPath(searchParams.get("next"));
      return NextResponse.redirect(new URL(nextPath, request.url));
    }
    console.error("OAuth code exchange failed:", error.message);
  } else {
    // Also reached when the database hook refuses an address that is not allowed.
    console.error("OAuth callback without code:", searchParams.get("error_description"));
  }

  return NextResponse.redirect(new URL("/login?error=auth_failed", request.url));
}
