export default function Home() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  // Placeholder (https://placeholder.supabase.co) chưa phải URL thật
  // nên vẫn tính là "chưa" — chỉ khi có URL project thật mới hiện "có".
  const configured =
    supabaseUrl !== "" && !supabaseUrl.includes("placeholder");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-2xl flex-col gap-6 px-8 py-16">
        <h1 className="text-3xl font-semibold text-black dark:text-zinc-50">
          Supabase Demo
        </h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">
          Supabase URL đã cấu hình:{" "}
          <strong className="text-black dark:text-zinc-50">
            {configured ? "có" : "chưa"}
          </strong>
        </p>
        {!configured && (
          <p className="text-sm text-zinc-500 dark:text-zinc-500">
            Đang dùng placeholder env — chờ account Supabase thật (browser
            task) rồi thay NEXT_PUBLIC_SUPABASE_URL và
            NEXT_PUBLIC_SUPABASE_ANON_KEY trong .env.local.
          </p>
        )}
        <nav className="flex gap-4 text-base">
          <a href="/login" className="underline">
            Log in
          </a>
          <a href="/signup" className="underline">
            Sign up
          </a>
          <a href="/notes" className="underline">
            Notes (protected)
          </a>
          <a href="/tasks" className="underline">
            Tasks (protected)
          </a>
        </nav>
      </main>
    </div>
  );
}
