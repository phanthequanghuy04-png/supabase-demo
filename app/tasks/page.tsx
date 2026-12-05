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
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans dark:bg-zinc-950">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Tasks
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Logged in as{" "}
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {user.email}
              </span>
            </p>
          </div>
          <SignOutButton />
        </div>
        <TasksCrud initialTasks={tasks ?? []} />
      </main>
    </div>
  );
}
