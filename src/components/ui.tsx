import type { ReactNode } from "react";

/** Shared styles: large, thumb-friendly buttons (min 56px high). */
export const primaryButtonClass =
  "min-h-14 w-full rounded-xl bg-neutral-900 px-6 text-lg font-medium text-white disabled:opacity-60 dark:bg-white dark:text-neutral-900";

export const secondaryButtonClass =
  "min-h-14 w-full rounded-xl border border-neutral-300 px-6 text-lg font-medium disabled:opacity-60 dark:border-neutral-700";

export function ErrorAlert({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-xl bg-red-50 p-4 text-base text-red-800 dark:bg-red-950 dark:text-red-200"
    >
      {children}
    </p>
  );
}
