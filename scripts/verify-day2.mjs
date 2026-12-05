// Verify Ngày 2 — Auth. Chạy khi dev server đang chạy ở http://localhost:3000:
//   node --env-file=.env.local scripts/verify-day2.mjs
// Kiểm tra 4 điểm của kế hoạch (HTTP-level, dùng session thật của User A):
//   1. Login User A → GET /notes trả 200 và hiện email của A.
//   2. Không login → GET /notes redirect về /login.
//   3. Sign out → GET /notes bằng cookie cũ → redirect về /login (session hết thật).
//   4. Login lại → GET /notes 3 lần liên tiếp → vẫn 200 (không auth loop).
// Không in mật khẩu, không in key, chỉ in email + status + Location.
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const BASE = "http://localhost:3000";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !anonKey) {
  console.error("Missing env in .env.local");
  process.exit(1);
}

const ref = new URL(url).hostname.split(".")[0];
const COOKIE_NAME = `sb-${ref}-auth-token`;

const accounts = JSON.parse(readFileSync(".test-accounts.json", "utf8"));
const userA = accounts.find((a) => a.email === "huy.demo.a@gmail.com");

const supabase = createClient(url, anonKey);
let pass = 0;
let fail = 0;
function check(name, ok, evidence) {
  console.log(`${ok ? "PASS" : "FAIL"} — ${name} — ${evidence}`);
  ok ? pass++ : fail++;
}

function sessionCookie(session) {
  // Giá trị cookie của @supabase/ssr (base64url): "base64-" + base64url(JSON session).
  // Nếu dài hơn MAX_CHUNK_SIZE (3180) thì tách thành cookie .0, .1, ... như
  // createChunks() trong @supabase/ssr.
  const value = "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url");
  const encoded = encodeURIComponent(value);
  if (encoded.length <= 3180) {
    return `${COOKIE_NAME}=${value}`;
  }
  const chunks = [];
  let rest = encoded;
  while (rest.length > 0) {
    let head = rest.slice(0, 3180);
    const lastEscape = head.lastIndexOf("%");
    if (lastEscape > 3180 - 3) head = head.slice(0, lastEscape);
    chunks.push(head);
    rest = rest.slice(head.length);
  }
  return chunks.map((c, i) => `${COOKIE_NAME}.${i}=${decodeURIComponent(c)}`).join("; ");
}

async function getNotes(cookie) {
  const res = await fetch(`${BASE}/notes`, {
    headers: cookie ? { Cookie: cookie } : {},
    redirect: "manual",
  });
  const body = res.status === 200 ? await res.text() : "";
  return { status: res.status, location: res.headers.get("location"), body };
}

// --- Check 2 trước: chưa login ---
{
  const r = await getNotes(null);
  check(
    "2. /notes khi chưa login → redirect /login",
    r.status === 307 && (r.location ?? "").includes("/login"),
    `status=${r.status} location=${r.location}`
  );
}

// --- Check 1: login A → /notes hiện email A ---
const { data: loginA, error: loginErr } = await supabase.auth.signInWithPassword({
  email: userA.email,
  password: userA.password,
});
if (loginErr || !loginA.session) {
  check("1. Login User A", false, loginErr?.message ?? "no session");
  process.exit(1);
}
const cookieA = sessionCookie(loginA.session);
{
  const r = await getNotes(cookieA);
  check(
    "1. /notes sau khi login A → 200 và hiện email của A",
    r.status === 200 && r.body.includes(userA.email),
    `status=${r.status} email-shown=${r.body.includes(userA.email)}`
  );
}

// --- Check 3: sign out → cookie cũ hết hiệu lực ---
{
  await supabase.auth.signOut();
  const r = await getNotes(cookieA);
  check(
    "3. Sign out → /notes bằng cookie cũ → redirect /login",
    r.status === 307 && (r.location ?? "").includes("/login"),
    `status=${r.status} location=${r.location}`
  );
}

// --- Check 4: login lại → refresh 3 lần vẫn login ---
{
  const { data, error } = await supabase.auth.signInWithPassword({
    email: userA.email,
    password: userA.password,
  });
  if (error || !data.session) {
    check("4. Login lại User A", false, error?.message ?? "no session");
  } else {
    const cookie = sessionCookie(data.session);
    let allOk = true;
    const statuses = [];
    for (let i = 0; i < 3; i++) {
      const r = await getNotes(cookie);
      statuses.push(r.status);
      if (r.status !== 200 || !r.body.includes(userA.email)) allOk = false;
    }
    check(
      "4. Refresh /notes 3 lần liên tiếp → vẫn login, không auth loop",
      allOk,
      `statuses=${statuses.join(",")} email-shown-each-time=${allOk}`
    );
  }
  await supabase.auth.signOut();
}

// --- Phụ: /auth/callback không có code → về /login ---
{
  const res = await fetch(`${BASE}/auth/callback`, { redirect: "manual" });
  check(
    "Phụ: /auth/callback không code → redirect /login",
    res.status === 307 && (res.headers.get("location") ?? "").includes("/login"),
    `status=${res.status} location=${res.headers.get("location")}`
  );
}

console.log(`\nKết quả: ${pass} PASS, ${fail} FAIL`);
process.exit(fail ? 1 : 0);
