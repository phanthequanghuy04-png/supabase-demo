"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Nút Sign out — gọi supabase.auth.signOut() để hủy session thật
// (không chỉ ẩn UI), rồi về /login.
export default function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-base font-medium text-black hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800"
    >
      Sign out
    </button>
  );
}
