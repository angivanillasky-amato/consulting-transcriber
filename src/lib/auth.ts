import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email: string;
};

/**
 * Data access gate: call it at the top of every protected page, Server Action
 * and Route Handler. Redirects to the login page when there is no session or
 * when the address is no longer in the allowlist (the database decides).
 */
export async function requireAllowedUser(): Promise<CurrentUser> {
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub || !claims.email) {
    redirect("/login");
  }

  const { data: isAllowed, error } = await supabase.rpc("is_current_user_allowed");
  if (error) {
    throw new Error(`Allowlist check failed: ${error.message}`);
  }
  if (isAllowed !== true) {
    // Revokes the user's sessions on all devices.
    await supabase.auth.signOut({ scope: "global" });
    redirect("/login?error=not_allowed");
  }

  return { id: claims.sub, email: claims.email };
}
