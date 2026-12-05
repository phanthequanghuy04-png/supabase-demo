"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { btnSecondary } from "../components/ui";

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
    <button type="button" onClick={handleSignOut} className={btnSecondary}>
      Sign out
    </button>
  );
}
