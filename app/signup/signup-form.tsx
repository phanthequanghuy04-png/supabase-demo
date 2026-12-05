"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { btnPrimary, errorClass, inputClass, labelClass } from "../components/ui";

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
      <label className={labelClass} htmlFor="signup-email">
        Email
        <input
          id="signup-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          className={inputClass}
        />
      </label>
      <div className="flex flex-col gap-1.5">
        <label className={labelClass} htmlFor="signup-password">
          Password
          <input
            id="signup-password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            autoComplete="new-password"
            className={inputClass}
          />
        </label>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          At least 6 characters.
        </p>
      </div>
      {message && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200"
        >
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className={errorClass}>
          {error}
        </p>
      )}
      <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
        {loading ? "Creating account…" : "Sign up"}
      </button>
    </form>
  );
}
