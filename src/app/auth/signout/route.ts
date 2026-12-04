import type { NextRequest } from "next/server";
import { redirectWithoutCache } from "@/lib/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * POST only, so a link or image on another site cannot sign the user out.
 * Signs out this device only; other devices keep their session.
 */
export async function POST(request: NextRequest) {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut({ scope: "local" });
  return redirectWithoutCache(new URL("/login", request.url), 303);
}
