"use client";

import { primaryButtonClass } from "@/components/ui";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled page error:", error.digest ?? error.message);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col justify-between gap-8 p-6">
      <div className="flex flex-1 flex-col justify-center gap-3 text-center">
        <h1 className="text-2xl font-semibold">Qualcosa non ha funzionato</h1>
        <p className="text-lg">
          Si è verificato un errore imprevisto. Riprova tra qualche istante.
        </p>
      </div>
      <div className="mx-auto w-full max-w-sm pb-4">
        <button type="button" onClick={reset} className={primaryButtonClass}>
          Riprova
        </button>
      </div>
    </main>
  );
}
