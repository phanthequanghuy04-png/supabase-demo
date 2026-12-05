import Link from "next/link";

// Shared site header on every page: brand + primary navigation.
// Static links only (no session read) so the home page stays fast;
// sign-out lives on the protected pages themselves.
export default function SiteHeader() {
  const navLink =
    "rounded-md px-2 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 sm:px-3 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50";

  return (
    <header className="shrink-0 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-sm font-bold text-white dark:bg-emerald-500 dark:text-zinc-950"
          >
            S
          </span>
          <span className="hidden text-base font-semibold tracking-tight text-zinc-900 sm:inline dark:text-zinc-50">
            Supabase Demo
          </span>
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-0.5">
          <Link href="/notes" className={navLink}>
            Notes
          </Link>
          <Link href="/tasks" className={navLink}>
            Tasks
          </Link>
          <Link href="/login" className={navLink}>
            Log in
          </Link>
          <Link
            href="/signup"
            className="ml-1 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Sign up
          </Link>
        </nav>
      </div>
    </header>
  );
}
