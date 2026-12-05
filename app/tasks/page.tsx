import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "../notes/sign-out-button";
import TasksCrud from "./tasks-crud";

// Trang bảo vệ — Server Component (xem comment ở app/notes/page.tsx).
export const instant = false;

// Quyền thật do RLS quyết định: select() dưới đây chỉ trả về tasks của
// chính user đang login (policy "Users read own tasks" so
// (select auth.uid()) = user_id). KHÔNG cần kiểm tra user_id ở client.
export default async function TasksPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("id, title, done, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Không tải được tasks: ${error.message}`);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-2xl flex-col gap-6 px-8 py-16">
        <h1 className="text-3xl font-semibold text-black dark:text-zinc-50">
          Tasks
        </h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">
          Logged in as{" "}
          <strong className="text-black dark:text-zinc-50">
            {user.email}
          </strong>
        </p>
        <nav className="flex gap-4 text-base">
          <a href="/notes" className="underline">
            Notes
          </a>
          <a href="/" className="underline">
            Home
          </a>
        </nav>
        <TasksCrud initialTasks={tasks ?? []} />
        <div>
          <SignOutButton />
        </div>
      </main>
    </div>
  );
}
