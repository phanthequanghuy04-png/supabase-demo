PASS [1/7] A creates 1 note + 1 task — note id 1b70d346…, task id a383f6fd…
PASS [2/7] B selects notes → 0 rows (cannot see A's notes) — returned 0 row(s)
PASS [3/7] B selects A's note by id → 0 rows (RLS filters per row) — returned 0 row(s)
PASS [4/7] B update/delete A's note → 0 rows affected — update affected 0, delete affected 0
PASS [5/7] B insert with user_id = A's id → blocked by WITH CHECK — error: new row violates row-level security policy for table "notes"
PASS [6/7] Anon (not logged in) selects notes → 0 rows — returned 0 row(s)
PASS [7/7] A logs in again → still sees own note (not locked out) — returned 1 row(s), title: Bí mật của A
Cleanup: test note + task deleted.

Result: 7/7 PASS

---

## Production re-run — 05/12/2026 12:18 +07 (sau khi deploy Vercel + cập nhật Site/Redirect URL)

Lệnh: `node --env-file=.env.local scripts/test-rls.mjs`

```
PASS [1/7] A creates 1 note + 1 task — note id eefd579a…, task id ee64b730…
PASS [2/7] B selects notes → 0 rows (cannot see A's notes) — returned 0 row(s)
PASS [3/7] B selects A's note by id → 0 rows (RLS filters per row) — returned 0 row(s)
PASS [4/7] B update/delete A's note → 0 rows affected — update affected 0, delete affected 0
PASS [5/7] B insert with user_id = A's id → blocked by WITH CHECK — error: new row violates row-level security policy for table "notes"
PASS [6/7] Anon (not logged in) selects notes → 0 rows — returned 0 row(s)
PASS [7/7] A logs in again → still sees own note (not locked out) — returned 1 row(s), title: Bí mật của A
Cleanup: test note + task deleted.

Result: 7/7 PASS
```

Lưu ý: test này gọi thẳng API Supabase (không qua app Vercel), nên nó
chứng minh RLS trên production project vẫn đúng — nhưng không chứng
minh được app đã deploy chạy đúng. Xem phần HTTP bên dưới.

## HTTP checks trên app production — CHƯA ĐẠT (bị Vercel Authentication chặn)

URL: https://supabase-demo-ezl9inq97-huy-47da.vercel.app

Mọi đường dẫn (`/`, `/login`, `/notes`, `/tasks`, `/signup`) đều trả
`302` về `https://vercel.com/sso-api?url=...` (kiểm chứng lại với
User-Agent Chrome — giống hệt). Nội dung response ghi rõ:

> Protected by Vercel Authentication

Tức là deployment đang bật Vercel Authentication (Deployment Protection):
khách ẩn danh không vào được app — chỉ tài khoản đã đăng nhập Vercel
mới thấy trang (đó là lý do browser task trước đó thấy trang chủ load
được: nó đang đăng nhập Vercel). Vì vậy các check đã định (`/` 200,
`/login` 200, `/notes` ẩn danh → 307 về `/login`) CHƯA thể kiểm chứng
được. Cần tắt Vercel Authentication trong Settings → Deployment
Protection của project trên Vercel rồi chạy lại HTTP checks.
