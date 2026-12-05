import { btnPrimary, btnSecondary } from "./components/ui";

// Home page — a real landing page for the demo, not a scaffold.
// No debug/config status is shown here: visitors see what the app does,
// the proof is measured numbers, and every link/route still works.

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="h-6 w-6 text-emerald-700 dark:text-emerald-400"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="h-6 w-6 text-emerald-700 dark:text-emerald-400"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
      />
    </svg>
  );
}

function PaperclipIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="h-6 w-6 text-emerald-700 dark:text-emerald-400"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.586-6.586a4 4 0 00-5.656-5.656l-6.586 6.586a6 6 0 108.486 8.486L20.5 13"
      />
    </svg>
  );
}

const proofStats = [
  { value: "7/7", label: "RLS tests passed" },
  { value: "7/7", label: "Storage tests passed" },
  { value: "2 + 1", label: "Tables + bucket, RLS on" },
  { value: "Live", label: "Deployed on Vercel" },
];

const features = [
  {
    icon: <UserIcon />,
    title: "Email login",
    body: "Sign up, log in, sign out. Sessions refresh in middleware, so a page refresh never kicks you out.",
    protectedBy: "Supabase Auth + middleware",
  },
  {
    icon: <LockIcon />,
    title: "Notes & tasks, yours only",
    body: "Every note and task belongs to one account. Another account sees 0 rows — checked by a two-account test, 7/7 passed.",
    protectedBy: "Postgres Row Level Security",
  },
  {
    icon: <PaperclipIcon />,
    title: "Private file attachments",
    body: "Attach files to any note. Files live in a private bucket and download only through 60-second signed URLs — never public links.",
    protectedBy: "Storage policies + signed URLs",
  },
];

const securityChecks = [
  "Two accounts tested: B sees 0 of A's notes",
  "B cannot update or delete A's rows",
  "Anonymous visitors see 0 rows",
  "No service key in the client — the app never needs one",
];

const stack = [
  "Next.js 16",
  "Supabase Auth",
  "PostgreSQL + RLS",
  "Supabase Storage",
  "Vercel",
  "Tailwind CSS",
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans dark:bg-zinc-950">
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 sm:px-6">
        {/* Hero */}
        <section className="flex flex-col items-center gap-6 py-16 text-center sm:py-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-sm font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-emerald-600"
            />
            Next.js 16 · Supabase · Live on Vercel
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
            Notes &amp; tasks that stay yours.
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
            A working notes and tasks app with email login — built to learn
            Supabase properly. Every row is protected by Row Level Security,
            every file lives in a private bucket, and every claim below is
            measured, not promised.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href="/signup" className={btnPrimary}>
              Sign up
            </a>
            <a href="/login" className={btnSecondary}>
              Log in
            </a>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            <a
              href="https://github.com/phanthequanghuy04-png/supabase-demo"
              className="font-medium text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
            >
              View source on GitHub →
            </a>
          </p>
        </section>

        {/* Proof strip */}
        <section aria-label="Measured results">
          <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-900">
            {proofStats.map((stat, i) => (
              <div
                key={stat.label}
                className={`flex flex-col gap-1 px-5 py-6 ${
                  i > 0 ? "border-zinc-200 dark:border-zinc-800" : ""
                } ${i % 2 === 1 ? "border-l" : ""} ${
                  i >= 2 ? "border-t sm:border-t-0" : ""
                } ${i > 0 ? "sm:border-l" : ""}`}
              >
                <dt className="order-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {stat.label}
                </dt>
                <dd className="order-1 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Features */}
        <section className="py-16 sm:py-20">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            What this app does
          </h2>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            Three things, each one protected at the database — not just in the
            interface.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.title}
                className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-700/10 dark:bg-emerald-400/10">
                  {feature.icon}
                </span>
                <h3 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                  {feature.title}
                </h3>
                <p className="flex-1 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {feature.body}
                </p>
                <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  Protected by: {feature.protectedBy}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Security, verified */}
        <section className="pb-16 sm:pb-20">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Security, verified — not claimed
            </h2>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              Two test accounts, one acting as the attacker. These are the
              results:
            </p>
            <ul className="mt-6 flex flex-col gap-3">
              {securityChecks.map((check) => (
                <li key={check} className="flex items-start gap-3 text-base">
                  <CheckIcon />
                  <span className="text-zinc-700 dark:text-zinc-300">
                    {check}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
              Built with{" "}
              {stack.map((item, i) => (
                <span key={item}>
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    {item}
                  </span>
                  {i < stack.length - 1 ? " · " : ""}
                </span>
              ))}
              .
            </p>
          </div>
        </section>

        {/* Final CTA */}
        <section className="pb-16 text-center sm:pb-20">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            Try it yourself
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
            Sign up takes seconds — no confirmation email for this demo. Create
            a note, attach a file, then try to read it from another account.
            You can&apos;t.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href="/signup" className={btnPrimary}>
              Sign up
            </a>
            <a href="/login" className={btnSecondary}>
              Log in
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
