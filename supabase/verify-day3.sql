-- Supabase Demo — Day 3 verification (05/12/2026)
-- Chạy trong Supabase Dashboard → SQL Editor SAU KHI đã chạy
-- supabase/migrations/001_init.sql. Kết quả mong đợi ghi trong
-- comment của từng query. Cả 4 mục (1, 2, 4, 5) đều phải PASS
-- trước khi sang Day 4. Mục 3 là kiểm tra bằng mắt.

-- 1. RLS đã bật trên cả 2 bảng
--    Kết quả mong đợi: 2 dòng, notes và tasks đều rowsecurity = true.
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
order by tablename;

-- 2. Mỗi bảng đủ 4 policy (SELECT / INSERT / UPDATE / DELETE)
--    Kết quả mong đợi: 8 dòng, mỗi cặp (bảng, lệnh) count = 1.
select tablename, cmd, count(*)
from pg_policies
where schemaname = 'public'
group by tablename, cmd
order by tablename, cmd;

-- 3. Liệt kê toàn bộ policy để kiểm tra bằng mắt
--    Kết quả mong đợi: 8 policy, tên "Users ... own notes/tasks",
--    mọi qual / with_check đều là (select auth.uid()) = user_id,
--    không có policy nào TO anon.
select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
order by tablename, cmd;

-- 4. Không có policy permissive USING (true) — lỗi phổ biến nhất của app AI-build
--    Kết quả mong đợi: 0 dòng.
select tablename, policyname
from pg_policies
where schemaname = 'public'
  and qual = 'true';

-- 5. Không có policy permissive WITH CHECK (true)
--    Kết quả mong đợi: 0 dòng.
select tablename, policyname
from pg_policies
where schemaname = 'public'
  and with_check = 'true';

-- Ngoài SQL: Dashboard → Advisors → Security phải báo 0 lỗi
-- rls_disabled_in_public ("Table publicly accessible").
