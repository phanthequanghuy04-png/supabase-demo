"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Form đăng ký — Client Component.
// Lỗi hiển thị NGUYÊN VĂN tiếng Anh của Supabase (không giấu lỗi khi học).
// Confirm email đang TẮT trong Dashboard (chỉ để học) nên signUp trả về
// session ngay — đăng ký xong là login luôn, không cần xác nhận email.
export default function SignupForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    setLoading(false);
    if (error) {
      // Lỗi gốc của Supabase, giữ nguyên tiếng Anh.
      setError(error.message);
      return;
    }
    if (data.session) {
      // Confirm email OFF → có session ngay, vào thẳng /notes.
      router.push("/notes");
      router.refresh();
      return;
    }
    // Confirm email đang BẬT (hoặc project yêu cầu xác nhận):
    // tài khoản đã tạo nhưng phải bấm link trong email mới login được.
    setMessage(
      "Account created — check your email for the confirmation link, then log in."
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm text-zinc-600 dark:text-zinc-400">
        Email
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-base text-black outline-none focus:border-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-50"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-zinc-600 dark:text-zinc-400">
        Password
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
          autoComplete="new-password"
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-base text-black outline-none focus:border-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-50"
        />
      </label>
      {message && (
        <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
          {message}
        </p>
      )}
      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-black px-4 py-2 text-base font-medium text-white disabled:opacity-50 dark:bg-zinc-50 dark:text-black"
      >
        {loading ? "Creating account…" : "Sign up"}
      </button>
    </form>
  );
}
