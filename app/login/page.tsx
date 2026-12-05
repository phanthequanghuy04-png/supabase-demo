import { Suspense } from "react";
import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-md flex-col gap-6 px-8 py-16">
        <h1 className="text-3xl font-semibold text-black dark:text-zinc-50">
          Log in
        </h1>
        <Suspense>
          <LoginForm />
        </Suspense>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Chưa có tài khoản?{" "}
          <a href="/signup" className="underline">
            Sign up
          </a>
        </p>
      </main>
    </div>
  );
}
