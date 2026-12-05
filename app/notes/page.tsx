import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "./sign-out-button";
import NotesCrud from "./notes-crud";

// Trang này đọc session cookie mỗi request (getUser) nên KHÔNG thể
// prerender tĩnh — cho phép block khi navigate (Next 16 + Cache
// Components: `dynamic = "force-dynamic"` cũ đã bị bỏ, dùng `instant = false`).
export const instant = false;

// Trang bảo vệ — Server Component.
// Chưa login → redirect('/login'). Đã login → hiện email + CRUD notes.
// getUser() validate JWT với Supabase mỗi request (không tin cookie mù).
//
// Quyền thật do RLS quyết định: select() dưới đây chỉ trả về notes của
// chính user đang login (policy "Users read own notes" so
// (select auth.uid()) = user_id). KHÔNG cần kiểm tra user_id ở client —
// đoạn if lọc theo user_id ở UI chỉ là trang trí, kẻ xấu gọi thẳng API
// bằng anon key sẽ bypass hết. RLS ở database mới là bảo vệ thật.
export default async function NotesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: notes, error } = await supabase
    .from("notes")
    .select("id, title, content, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Không tải được notes: ${error.message}`);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-2xl flex-col gap-6 px-8 py-16">
        <h1 className="text-3xl font-semibold text-black dark:text-zinc-50">
          Notes
        </h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">
          Logged in as{" "}
          <strong className="text-black dark:text-zinc-50">
            {user.email}
          </strong>
        </p>
        <nav className="flex gap-4 text-base">
          <a href="/tasks" className="underline">
            Tasks
          </a>
          <a href="/" className="underline">
            Home
          </a>
        </nav>
        <NotesCrud initialNotes={notes ?? []} userId={user.id} />
        <div>
          <SignOutButton />
        </div>
      </main>
    </div>
  );
}
