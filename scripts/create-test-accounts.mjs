// Tạo / kiểm tra 2 tài khoản test dùng cả tuần học Supabase.
// Chạy: node --env-file=.env.local scripts/create-test-accounts.mjs
// Đọc tài khoản từ .test-accounts.json (local, đã gitignore — KHÔNG commit).
// Script này không in mật khẩu ra màn hình, chỉ in email + OK/FAIL.
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !anonKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local");
  process.exit(1);
}

const accounts = JSON.parse(readFileSync(".test-accounts.json", "utf8"));
const supabase = createClient(url, anonKey);

for (const { email, password } of accounts) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (!error) {
    console.log(`${email}: SIGNUP OK (session: ${data.session ? "yes" : "no"})`);
    continue;
  }
  if (/already registered/i.test(error.message)) {
    // Tài khoản đã tồn tại (chạy lại script) → kiểm tra mật khẩu đã lưu
    // vẫn đăng nhập được.
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    console.log(
      `${email}: ALREADY EXISTS, login with stored password: ${loginError ? "FAIL (" + loginError.message + ")" : "OK"}`
    );
    await supabase.auth.signOut();
    continue;
  }
  console.log(`${email}: SIGNUP FAIL (${error.message})`);
}
