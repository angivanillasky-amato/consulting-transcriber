"use client";

import { ErrorAlert, primaryButtonClass } from "@/components/ui";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function GoogleSignInButton({ nextPath }: { nextPath: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function signIn() {
    setIsLoading(true);
    setErrorMessage(null);
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("next", nextPath);

    const { error } = await createSupabaseBrowserClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl.toString() },
    });
    // On success the browser leaves the page, so only errors land here.
    if (error) {
      console.error("Google sign-in failed:", error.message);
      setErrorMessage(
        "Impossibile avviare l'accesso con Google. Controlla la connessione e riprova.",
      );
      setIsLoading(false);
    }
  }

  return (
    <>
      {errorMessage && <ErrorAlert>{errorMessage}</ErrorAlert>}
      <button type="button" onClick={signIn} disabled={isLoading} className={primaryButtonClass}>
        {isLoading ? "Apertura di Google…" : "Accedi con Google"}
      </button>
    </>
  );
}
