import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "./sign-out-button";

// Trang này đọc session cookie mỗi request (getUser) nên KHÔNG thể
// prerender tĩnh — cho phép block khi navigate (Next 16 + Cache
// Components: `dynamic = "force-dynamic"` cũ đã bị bỏ, dùng `instant = false`).
export const instant = false;

// Trang bảo vệ — Server Component.
// Chưa login → redirect('/login'). Đã login → hiện email + nút Sign out.
// getUser() validate JWT với Supabase mỗi request (không tin cookie mù).
export default async function NotesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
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
        <p className="text-sm text-zinc-500 dark:text-zinc-500">
          Trang này chỉ hiện khi đã đăng nhập (Server Component gọi
          getUser() — chưa login sẽ bị redirect về /login). CRUD notes sẽ
          làm ở Ngày 3–4 sau khi tạo bảng + RLS.
        </p>
        <div>
          <SignOutButton />
        </div>
      </main>
    </div>
  );
}
