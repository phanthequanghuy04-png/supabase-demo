// Test Storage — bài test Ngày 5 (kế hoạch học Supabase).
// Chạy: node --env-file=.env.local scripts/test-storage.mjs
// Đọc tài khoản từ .test-accounts.json (local, đã gitignore — KHÔNG commit).
// Script này KHÔNG in mật khẩu ra màn hình, chỉ in email + PASS/FAIL.
//
// Ý nghĩa: chứng minh file đính kèm trong bucket private "attachments"
// cũng bị chặn theo user như bảng notes — User B gọi thẳng API bằng
// anon key vẫn không liệt kê/tải được file của User A. Download chỉ qua
// createSignedUrl (link có hạn), KHÔNG dùng URL public cho file riêng tư.
//
// YÊU CẦU: bucket "attachments" (private) + 3 policy trên storage.objects
// (upload/read/delete file trong thư mục mang id của mình) phải tồn tại
// trước khi chạy — nếu chưa có, test 1 sẽ báo lỗi "Bucket not found".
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

const fileName = `hello-${Date.now()}.txt`;
const fileBody = "Hello from A — storage test file.";
let noteId = null;
let userAId = null;
const folder = () => `${userAId}/${noteId}`;

try {
  // 1) Login A → tạo 1 note → upload file vào attachments/<userA>/<note>/hello-*.txt
  const a = await login(userA.email, userA.password);
  userAId = a.userId;
  const { data: note, error: noteError } = await a.client
    .from("notes")
    .insert({ title: "Note có file đính kèm", content: "Test storage Ngày 5." })
    .select("id")
    .single();
  noteId = note?.id ?? null;
  let uploadError = null;
  if (noteId) {
    const res = await a.client.storage
      .from("attachments")
      .upload(`${folder()}/${fileName}`, new Blob([fileBody], { type: "text/plain" }), {
        upsert: false,
      });
    uploadError = res.error;
  }
  check(
    1,
    "A uploads a file to attachments/<userA>/<note>/hello-*.txt",
    !noteError && !!noteId && !uploadError,
    noteError
      ? `note: ${noteError.message}`
      : uploadError
        ? `upload: ${uploadError.message}`
        : `path ${folder()}/${fileName}`
  );

  // 2) A liệt kê file trong thư mục của note → 1 file.
  const { data: aFiles, error: aListError } = await a.client.storage
    .from("attachments")
    .list(folder());
  check(
    2,
    "A lists files in own note folder → 1 file",
    !aListError && aFiles.length === 1 && aFiles[0].name === fileName,
    aListError ? aListError.message : `returned ${aFiles.length} file(s)`
  );

  // 3) A tạo signed URL → tải được nội dung đúng.
  const { data: signed, error: signError } = await a.client.storage
    .from("attachments")
    .createSignedUrl(`${folder()}/${fileName}`, 60);
  let fetched = null;
  let fetchError = null;
  if (!signError && signed) {
    try {
      const res = await fetch(signed.signedUrl);
      fetched = res.status === 200 ? await res.text() : null;
      if (res.status !== 200) fetchError = `HTTP ${res.status}`;
    } catch (e) {
      fetchError = e.message;
    }
  }
  check(
    3,
    "A downloads via createSignedUrl → content matches",
    !signError && fetched === fileBody,
    signError
      ? signError.message
      : fetchError ?? `content: ${JSON.stringify(fetched)}`
  );

  // 4) Login B → liệt kê thư mục của A → 0 file (hoặc lỗi policy).
  const b = await login(userB.email, userB.password);
  const { data: bFiles, error: bListError } = await b.client.storage
    .from("attachments")
    .list(folder());
  check(
    4,
    "B lists A's note folder → 0 files (cannot see A's files)",
    bListError ? true : bFiles.length === 0,
    bListError ? `error (blocked): ${bListError.message}` : `returned ${bFiles.length} file(s)`
  );

  // 5) B thử tạo signed URL cho file của A → phải bị chặn (lỗi) hoặc link tải về lỗi.
  const { data: bSigned, error: bSignError } = await b.client.storage
    .from("attachments")
    .createSignedUrl(`${folder()}/${fileName}`, 60);
  let bFetchBlocked = false;
  let bDetail = "";
  if (bSignError) {
    bFetchBlocked = true;
    bDetail = `error (blocked): ${bSignError.message}`;
  } else if (bSigned) {
    try {
      const res = await fetch(bSigned.signedUrl);
      bFetchBlocked = res.status !== 200;
      bDetail = `signed URL issued but fetch → HTTP ${res.status}`;
    } catch (e) {
      bFetchBlocked = true;
      bDetail = `signed URL issued but fetch failed: ${e.message}`;
    }
  }
  check(
    5,
    "B createSignedUrl for A's file → blocked (no usable link)",
    bFetchBlocked,
    bDetail || "B got a working download link (leak!)"
  );

  // 6) Chưa login (anon) liệt kê thư mục của A → 0 file (hoặc lỗi).
  const anon = createClient(url, anonKey);
  const { data: anonFiles, error: anonError } = await anon.storage
    .from("attachments")
    .list(folder());
  check(
    6,
    "Anon lists A's note folder → 0 files",
    anonError ? true : anonFiles.length === 0,
    anonError ? `error (blocked): ${anonError.message}` : `returned ${anonFiles.length} file(s)`
  );

  // 7) A xóa file → liệt kê lại → 0 file; dọn note test.
  const { error: delError } = await a.client.storage
    .from("attachments")
    .remove([`${folder()}/${fileName}`]);
  const { data: afterDel, error: afterDelError } = await a.client.storage
    .from("attachments")
    .list(folder());
  check(
    7,
    "A deletes own file → folder empty again",
    !delError && !afterDelError && afterDel.length === 0,
    delError
      ? `delete: ${delError.message}`
      : afterDelError
        ? afterDelError.message
        : `returned ${afterDel.length} file(s)`
  );
  await a.client.from("notes").delete().eq("id", noteId);
  console.log("Cleanup: test file + note deleted.");
} catch (err) {
  console.error(`ERROR: ${err.message}`);
  process.exit(1);
}

const passed = results.filter(Boolean).length;
console.log(`\nResult: ${passed}/7 PASS`);
process.exit(passed === 7 ? 0 : 1);
