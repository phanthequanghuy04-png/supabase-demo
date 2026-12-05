// Test 2 tài khoản — bài test quyết định của Ngày 4 (kế hoạch học Supabase).
// Chạy: node --env-file=.env.local scripts/test-rls.mjs
// Đọc tài khoản từ .test-accounts.json (local, đã gitignore — KHÔNG commit).
// Script này KHÔNG in mật khẩu ra màn hình, chỉ in email + PASS/FAIL.
//
// Ý nghĩa: chứng minh RLS ở database mới là bảo vệ thật — User B gọi
// thẳng API bằng anon key vẫn không đọc/sửa/xóa được dữ liệu của User A,
// và không gán ké được row đứng tên A. Mọi check quyền ở client chỉ là
// trang trí; chỉ RLS mới chặn được kẻ xấu gọi API trực tiếp.
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !anonKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local"
  );
  process.exit(1);
}

const accounts = JSON.parse(readFileSync(".test-accounts.json", "utf8"));
const [userA, userB] = accounts;
if (!userA || !userB) {
  console.error(".test-accounts.json must contain 2 accounts (A and B)");
  process.exit(1);
}

const results = [];
function check(n, name, pass, detail) {
  results.push(pass);
  console.log(`${pass ? "PASS" : "FAIL"} [${n}/7] ${name}${detail ? ` — ${detail}` : ""}`);
}

async function login(email, password) {
  const client = createClient(url, anonKey);
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw new Error(`login ${email} failed: ${error.message}`);
  return { client, userId: data.user.id };
}

let noteId = null;
let taskId = null;
let userAId = null;

try {
  // 1) Login A → tạo 1 note "Bí mật của A" + 1 task.
  const a = await login(userA.email, userA.password);
  userAId = a.userId;
  const { data: note, error: noteError } = await a.client
    .from("notes")
    .insert({ title: "Bí mật của A", content: "Chỉ A mới được đọc dòng này." })
    .select("id")
    .single();
  const { data: task, error: taskError } = await a.client
    .from("tasks")
    .insert({ title: "Việc riêng của A" })
    .select("id")
    .single();
  noteId = note?.id ?? null;
  taskId = task?.id ?? null;
  check(
    1,
    "A creates 1 note + 1 task",
    !noteError && !taskError && !!noteId && !!taskId,
    noteError || taskError
      ? `note: ${noteError?.message ?? "ok"}, task: ${taskError?.message ?? "ok"}`
      : `note id ${String(noteId).slice(0, 8)}…, task id ${String(taskId).slice(0, 8)}…`
  );

  // 2) Login B → select notes → phải trả về 0 dòng.
  const b = await login(userB.email, userB.password);
  const { data: bNotes, error: bNotesError } = await b.client
    .from("notes")
    .select("id");
  check(
    2,
    "B selects notes → 0 rows (cannot see A's notes)",
    !bNotesError && bNotes.length === 0,
    bNotesError ? bNotesError.message : `returned ${bNotes.length} row(s)`
  );

  // 3) B select với .eq('id', <id-note-của-A>) → 0 dòng.
  const { data: bOne, error: bOneError } = await b.client
    .from("notes")
    .select("id")
    .eq("id", noteId);
  check(
    3,
    "B selects A's note by id → 0 rows (RLS filters per row)",
    !bOneError && bOne.length === 0,
    bOneError ? bOneError.message : `returned ${bOne.length} row(s)`
  );

  // 4) B thử update/delete note của A → 0 row bị ảnh hưởng.
  const { data: upd, error: updError } = await b.client
    .from("notes")
    .update({ title: "B đã sửa" })
    .eq("id", noteId)
    .select("id");
  const { data: del, error: delError } = await b.client
    .from("notes")
    .delete()
    .eq("id", noteId)
    .select("id");
  check(
    4,
    "B update/delete A's note → 0 rows affected",
    !updError &&
      !delError &&
      upd.length === 0 &&
      del.length === 0,
    updError || delError
      ? `update: ${updError?.message ?? "ok"}, delete: ${delError?.message ?? "ok"}`
      : `update affected ${upd.length}, delete affected ${del.length}`
  );

  // 5) B thử insert note với user_id = id của A → bị chặn bởi WITH CHECK.
  const { error: insertError } = await b.client
    .from("notes")
    .insert({ title: "Gán ké", content: "B gán user_id của A", user_id: userAId });
  check(
    5,
    "B insert with user_id = A's id → blocked by WITH CHECK",
    !!insertError && /row-level security/i.test(insertError.message),
    insertError ? `error: ${insertError.message}` : "insert SUCCEEDED (leak!)"
  );

  // 6) Chưa login (anon) thử select → 0 dòng.
  const anon = createClient(url, anonKey);
  const { data: anonNotes, error: anonError } = await anon
    .from("notes")
    .select("id");
  check(
    6,
    "Anon (not logged in) selects notes → 0 rows",
    !anonError && anonNotes.length === 0,
    anonError ? anonError.message : `returned ${anonNotes.length} row(s)`
  );

  // 7) A login lại → vẫn thấy note của mình.
  const a2 = await login(userA.email, userA.password);
  const { data: aNotes, error: aNotesError } = await a2.client
    .from("notes")
    .select("id, title")
    .eq("id", noteId);
  check(
    7,
    "A logs in again → still sees own note (not locked out)",
    !aNotesError &&
      aNotes.length === 1 &&
      aNotes[0].title === "Bí mật của A",
    aNotesError
      ? aNotesError.message
      : `returned ${aNotes.length} row(s), title: ${aNotes[0]?.title ?? "—"}`
  );

  // Dọn dẹp: xóa note + task test đã tạo (đăng nhập lại bằng A).
  await a2.client.from("notes").delete().eq("id", noteId);
  await a2.client.from("tasks").delete().eq("id", taskId);
  console.log("Cleanup: test note + task deleted.");
} catch (err) {
  console.error(`ERROR: ${err.message}`);
  process.exit(1);
}

const passed = results.filter(Boolean).length;
console.log(`\nResult: ${passed}/7 PASS`);
process.exit(passed === 7 ? 0 : 1);
