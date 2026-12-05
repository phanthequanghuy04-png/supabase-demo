# Kết quả test RLS 2 tài khoản — Ngày 4 (05/12/2026)

Chạy: `node --env-file=.env.local scripts/test-rls.mjs`

## Kết quả: 0/7 PASS — bị chặn bởi thiếu GRANT, KHÔNG phải lỗi RLS

```
FAIL [1/7] A creates 1 note + 1 task — note: permission denied for table notes, task: permission denied for table tasks
FAIL [2/7] B selects notes → 0 rows (cannot see A's notes) — permission denied for table notes
FAIL [3/7] B selects A's note by id → 0 rows (RLS filters per row) — invalid input syntax for type uuid: "null"
FAIL [4/7] B update/delete A's note → 0 rows affected — update: invalid input syntax for type uuid: "null", delete: invalid input syntax for type uuid: "null"
FAIL [5/7] B insert with user_id = A's id → blocked by WITH CHECK — error: permission denied for table notes
FAIL [6/7] Anon (not logged in) selects notes → 0 rows — permission denied for table notes
FAIL [7/7] A logs in again → still sees own note (not locked out) — invalid input syntax for type uuid: "null"
Cleanup: test note + task deleted.

Result: 0/7 PASS
```

## Chẩn đoán

- Lỗi `permission denied for table notes/tasks` (Postgres 42501, tầng quyền
  bảng) — khác hẳn lỗi RLS: RLS đúng thì SELECT trả 0 dòng, INSERT lỗi
  `new row violates row-level security policy`.
- Nguyên nhân: migration Ngày 3 tạo bảng + policy bằng SQL Editor nhưng
  **không chạy GRANT** cho role `anon` / `authenticated`. Bảng tạo bằng SQL
  (khác với tạo qua Dashboard, Supabase tự grant) mặc định không có quyền
  cho role nào ngoài `postgres` — nên mọi query qua anon key đều bị chặn
  trước khi RLS kịp chạy.
- Test 3/4/7 lỗi `invalid input syntax for type uuid: "null"` chỉ là hệ quả
  dây chuyền: test 1 không insert được nên không có note id để test tiếp.
- Kiểm tra Ngày 3 (rowsecurity, số policy, Security Advisor) đều PASS vì
  chúng không kiểm tra quyền bảng — đó là lỗ hổng trong checklist Ngày 3.

## Cách sửa (chạy 1 lần trong Supabase Dashboard → SQL Editor)

```sql
grant select, insert, update, delete on table public.notes to anon, authenticated;
grant select, insert, update, delete on table public.tasks to anon, authenticated;
```

GRANT chạy lại nhiều lần vẫn an toàn. Sau khi chạy, chạy lại test này —
kỳ vọng 7/7 PASS. Đã bổ sung 2 dòng GRANT vào
`supabase/migrations/001_init.sql` để file migration đầy đủ cho lần sau.

## Chưa làm (cần quyền Dashboard / trình duyệt thật — không làm được ở đây)

- Test "cố tình phá 1 lần": tắt 1 policy SELECT của `notes` → 0 row → bật
  lại → chạy lại test. Cần truy cập Dashboard.
- Test tay 2 trình duyệt (Chrome thường = A, Chrome ẩn danh = B).
  Chromium trên máy này không gọi được API Supabase (lỗi tunnel).
