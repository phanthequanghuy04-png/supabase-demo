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
    <div className="flex flex-1 flex-col bg-zinc-50 font-sans dark:bg-zinc-950">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Notes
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
        <NotesCrud initialNotes={notes ?? []} userId={user.id} />
      </main>
    </div>
  );
}
