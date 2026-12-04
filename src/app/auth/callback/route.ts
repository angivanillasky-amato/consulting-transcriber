import type { NextRequest } from "next/server";
import { getSafeRedirectPath } from "@/lib/auth-rules";
import { redirectWithoutCache } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/** Must match the message returned by public.hook_before_user_created (see supabase/migrations). */
const HOOK_REFUSAL_MESSAGE = "Indirizzo non autorizzato";

/** Google sends the user back here; the one-time code is exchanged for a session cookie. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const nextPath = getSafeRedirectPath(searchParams.get("next"));
      return redirectWithoutCache(new URL(nextPath, request.url));
    }
    console.error("OAuth code exchange failed:", error.message);
    return redirectWithoutCache(new URL("/login?error=auth_failed", request.url));
  }

  const errorDescription = searchParams.get("error_description") ?? "";
  console.error("OAuth callback without code:", searchParams.get("error"), errorDescription);
  const errorCode = errorDescription.includes(HOOK_REFUSAL_MESSAGE) ? "not_allowed" : "auth_failed";
  return redirectWithoutCache(new URL(`/login?error=${errorCode}`, request.url));
}
