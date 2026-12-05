import { Suspense } from "react";
import LoginForm from "./login-form";
import { cardClass } from "../components/ui";

export default function LoginPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-4 py-12 font-sans dark:bg-zinc-950">
      <main className="w-full max-w-md">
        <div className={`${cardClass} p-6 sm:p-8`}>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Welcome back
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Log in to your notes and tasks.
          </p>
          <div className="mt-6">
            <Suspense>
              <LoginForm />
            </Suspense>
          </div>
          <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
            Don&apos;t have an account?{" "}
            <a
              href="/signup"
              className="font-medium text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
            >
              Sign up
            </a>
          </p>
        </div>
        <p className="mt-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
          Protected by Supabase Auth · Your notes stay yours.
        </p>
      </main>
    </div>
  );
}
