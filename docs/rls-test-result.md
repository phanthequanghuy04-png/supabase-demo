PASS [1/7] A creates 1 note + 1 task — note id 1b70d346…, task id a383f6fd…
PASS [2/7] B selects notes → 0 rows (cannot see A's notes) — returned 0 row(s)
PASS [3/7] B selects A's note by id → 0 rows (RLS filters per row) — returned 0 row(s)
PASS [4/7] B update/delete A's note → 0 rows affected — update affected 0, delete affected 0
PASS [5/7] B insert with user_id = A's id → blocked by WITH CHECK — error: new row violates row-level security policy for table "notes"
PASS [6/7] Anon (not logged in) selects notes → 0 rows — returned 0 row(s)
PASS [7/7] A logs in again → still sees own note (not locked out) — returned 1 row(s), title: Bí mật của A
Cleanup: test note + task deleted.

Result: 7/7 PASS
