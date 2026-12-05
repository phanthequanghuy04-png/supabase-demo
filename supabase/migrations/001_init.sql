-- Supabase Demo — Day 3 migration (05/12/2026)
-- 2 bảng + RLS. Cách chạy: copy toàn bộ file này, paste vào
-- Supabase Dashboard → SQL Editor → Run (1 lần duy nhất).
-- KHÔNG chạy lại khi đã chạy xong (create table sẽ báo lỗi đã tồn tại).
-- Verify sau khi chạy: xem supabase/verify-day3.sql.

-- Bảng 1: notes (ghi chú riêng của từng user)
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  content text,
  created_at timestamptz not null default now()
);
alter table public.notes enable row level security;
create policy "Users read own notes"    on public.notes for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users insert own notes"  on public.notes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update own notes"  on public.notes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete own notes"  on public.notes for delete to authenticated using ((select auth.uid()) = user_id);
create index notes_user_id_idx on public.notes (user_id); -- cột dùng trong policy PHẢI có index, không thì query chậm 100x khi bảng lớn

-- Bảng 2: tasks (việc cần làm, có thêm cột done để demo UPDATE/DELETE khác nhau)
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  done boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.tasks enable row level security;
create policy "Users read own tasks"    on public.tasks for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users insert own tasks"  on public.tasks for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update own tasks"  on public.tasks for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete own tasks"  on public.tasks for delete to authenticated using ((select auth.uid()) = user_id);
create index tasks_user_id_idx on public.tasks (user_id); -- như notes: cột dùng trong policy PHẢI có index
