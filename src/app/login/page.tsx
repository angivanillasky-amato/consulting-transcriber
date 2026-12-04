import { ErrorAlert } from "@/components/ui";
import { getSafeRedirectPath } from "@/lib/auth-rules";
import { GoogleSignInButton } from "./google-sign-in-button";

const ERROR_MESSAGES: Record<string, string> = {
  not_allowed: "Questo indirizzo non è autorizzato ad accedere all'applicazione.",
  auth_failed:
    "Accesso non riuscito. Riprova; se il problema continua, verifica di usare un indirizzo autorizzato.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const errorCode = typeof params.error === "string" ? params.error : undefined;
  const errorMessage = errorCode ? (ERROR_MESSAGES[errorCode] ?? ERROR_MESSAGES.auth_failed) : null;
  const nextPath = getSafeRedirectPath(typeof params.next === "string" ? params.next : null);

  return (
    <main className="flex flex-1 flex-col justify-between gap-8 p-6">
      <div className="flex flex-1 flex-col justify-center gap-3 text-center">
        <h1 className="text-3xl font-semibold">Trascrizioni consulenze</h1>
        <p className="text-lg text-neutral-600 dark:text-neutral-400">
          Accedi con il tuo account Google per continuare.
        </p>
      </div>

      <div className="mx-auto flex w-full max-w-sm flex-col gap-4 pb-4">
        {errorMessage && <ErrorAlert>{errorMessage}</ErrorAlert>}
        <GoogleSignInButton nextPath={nextPath} />
      </div>
    </main>
  );
}
