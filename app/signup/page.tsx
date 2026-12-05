import SignupForm from "./signup-form";

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-md flex-col gap-6 px-8 py-16">
        <h1 className="text-3xl font-semibold text-black dark:text-zinc-50">
          Sign up
        </h1>
        <SignupForm />
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Đã có tài khoản?{" "}
          <a href="/login" className="underline">
            Log in
          </a>
        </p>
      </main>
    </div>
  );
}
