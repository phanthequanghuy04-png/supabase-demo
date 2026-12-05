# Kết quả test Storage — Ngày 5 (05/12/2026)

Lệnh: `node --env-file=.env.local scripts/test-storage.mjs`

## Lần chạy 2 (sau khi bucket + policy đã có) — 7/7 PASS

```
PASS [1/7] A uploads a file to attachments/<userA>/<note>/hello-*.txt
PASS [2/7] A lists files in own note folder → 1 file
PASS [3/7] A downloads via createSignedUrl → content matches
PASS [4/7] B lists A's note folder → 0 files (cannot see A's files)
PASS [5/7] B createSignedUrl for A's file → blocked (no usable link) — error: Object not found
PASS [6/7] Anon lists A's note folder → 0 files
PASS [7/7] A deletes own file → folder empty again
Cleanup: test file + note deleted.

Result: 7/7 PASS
```

Ý nghĩa: file đính kèm trong bucket private `attachments` cũng bị chặn
theo user như bảng notes — B gọi thẳng API bằng anon key vẫn không
liệt kê/tải được file của A; download chỉ qua `createSignedUrl` (60 giây).

## Lần chạy 1 (trước khi bucket được tạo) — 4/7 PASS

Lần chạy đầu chỉ đậu 4/7: test 1 lỗi `new row violates row-level
security policy` khi upload (kéo theo test 2, 3 lỗi vì không có file).
Nguyên nhân KHÔNG phải lỗi code: lúc đó bucket `attachments` chưa tồn
tại (`getBucket` báo `Bucket not found`) và 3 policy trên
`storage.objects` cũng chưa có — browser task tạo bucket/policy đang
chạy song song và hoàn thành sau đó vài phút. Chạy lại sau khi bucket +
policy đã live thì 7/7 PASS (xem trên). File test + note test đã được
dọn sau mỗi lần chạy.

---

## Production re-run — 05/12/2026 12:18 +07 (sau khi deploy Vercel + cập nhật Site/Redirect URL)

Lệnh: `node --env-file=.env.local scripts/test-storage.mjs`

```
PASS [1/7] A uploads a file to attachments/<userA>/<note>/hello-*.txt — path 1072fc6e-9ef6-488d-b789-4c580dca6f28/ac1020c3-64ad-4062-9d8c-fbae8d6e0b93/hello-1796447889152.txt
PASS [2/7] A lists files in own note folder → 1 file — returned 1 file(s)
PASS [3/7] A downloads via createSignedUrl → content matches — content: "Hello from A — storage test file."
PASS [4/7] B lists A's note folder → 0 files (cannot see A's files) — returned 0 file(s)
PASS [5/7] B createSignedUrl for A's file → blocked (no usable link) — error: Object not found
PASS [6/7] Anon lists A's note folder → 0 files — returned 0 file(s)
PASS [7/7] A deletes own file → folder empty again — returned 0 file(s)
Cleanup: test file + note deleted.

Result: 7/7 PASS
```

Như test RLS, test này gọi thẳng API Supabase nên chứng minh policy
trên bucket `attachments` trên production project vẫn đúng. HTTP checks
trên app Vercel thì bị chặn như ghi trong docs/rls-test-result.md
("Protected by Vercel Authentication" — mọi đường dẫn đều 302 về
vercel.com/sso-api) — cần tắt Vercel Authentication rồi kiểm chứng lại.
