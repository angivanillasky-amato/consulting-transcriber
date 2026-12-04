import { secondaryButtonClass } from "@/components/ui";
import { requireAllowedUser } from "@/lib/auth";

export default async function HomePage() {
  const user = await requireAllowedUser();

  return (
    <main className="flex flex-1 flex-col justify-between gap-8 p-6">
      <div className="flex flex-1 flex-col justify-center gap-3 text-center">
        <h1 className="text-2xl font-semibold">Trascrizioni consulenze</h1>
        <p className="text-lg">Applicazione in costruzione.</p>
        <p className="break-all text-base text-neutral-600 dark:text-neutral-400">
          Accesso effettuato come {user.email}
        </p>
      </div>

      <form action="/auth/signout" method="post" className="mx-auto w-full max-w-sm pb-4">
        <button type="submit" className={secondaryButtonClass}>
          Esci
        </button>
      </form>
    </main>
  );
}
