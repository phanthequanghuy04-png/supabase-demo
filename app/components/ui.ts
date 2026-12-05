// Shared visual tokens (class strings only — no logic).
// One source of truth so every page speaks the same design language.
// Contrast: primary buttons are near-black/white (17:1); green accents use
// emerald-700 in light mode (5.8:1 on white) and emerald-400 in dark mode.
// Touch targets: primary actions 44px (min-h-11), secondary row actions 40px.

export const btnPrimary =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-zinc-900 px-5 py-2.5 text-base font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200";

export const btnSecondary =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-base font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800";

export const btnSmall =
  "inline-flex min-h-10 cursor-pointer items-center justify-center rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800";

export const btnDanger =
  "inline-flex min-h-10 cursor-pointer items-center justify-center rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700";

export const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-700 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:placeholder:text-zinc-500 dark:focus:border-emerald-400";

export const cardClass =
  "rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900";

export const errorClass =
  "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200";

export const labelClass =
  "flex flex-col gap-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-100";
