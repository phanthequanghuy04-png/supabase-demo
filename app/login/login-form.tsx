"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { btnPrimary, errorClass, inputClass, labelClass } from "../components/ui";

// Form đăng nhập — Client Component.
// Lỗi hiển thị NGUYÊN VĂN tiếng Anh của Supabase (không giấu lỗi khi học).
export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackError = searchParams.get("error");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (error) {
      // Lỗi gốc của Supabase, giữ nguyên tiếng Anh.
      setError(error.message);
      return;
    }
    router.push("/notes");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className={labelClass} htmlFor="login-email">
        Email
        <input
          id="login-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          className={inputClass}
        />
      </label>
      <label className={labelClass} htmlFor="login-password">
        Password
        <input
          id="login-password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
          className={inputClass}
        />
      </label>
      {callbackError && (
        <p role="alert" className={errorClass}>
          Auth callback failed: {callbackError}
        </p>
      )}
      {error && (
        <p role="alert" className={errorClass}>
          {error}
        </p>
      )}
      <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
        {loading ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
