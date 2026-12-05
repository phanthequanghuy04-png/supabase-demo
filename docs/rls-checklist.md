# RLS Checklist — before you ship a Supabase app

One page. Every box must be checked before real user data goes in.

## Tables

- [ ] RLS is **ON** for every table — verify with `SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND rowsecurity = false;` → **0 rows**.
- [ ] Every table has all four policies: SELECT, INSERT, UPDATE, DELETE.
- [ ] Every policy is owner-only: `USING ((select auth.uid()) = user_id)` — never `USING (true)`.
- [ ] UPDATE policies have **both** `USING` and `WITH CHECK` (same owner expression). Without `WITH CHECK`, a user can reassign a row to someone else's `user_id`.
- [ ] No permissive policy anywhere — verify with `SELECT tablename, policyname FROM pg_policies WHERE schemaname = 'public' AND (qual = 'true' OR with_check = 'true');` → **0 rows**.
- [ ] Index on every `user_id` column used in a policy (the column in the policy expression needs an index).
- [ ] `user_id` references `auth.users` with `ON DELETE CASCADE` so deleting a user deletes their data.

## Grants — the silent 0/7 trap

- [ ] `GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE <table> TO anon, authenticated;` for every table.
- Tables created in the SQL Editor get **no privileges by default**. Without the GRANT, every query fails with `permission denied for table` (Postgres error 42501) **before RLS is even reached** — the test suite then fails 0/7 and it looks like an RLS failure. It is not.

## Keys

- [ ] The client uses **only** the anon key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`). The anon key is public by design — RLS is the only layer between it and the data.
- [ ] The `service_role` key is **never** in client code, never in a frontend env var, never in git history. It bypasses all RLS.
- [ ] Verify the repo history: `git grep -i "eyJhbGci"` shows no real keys (only the literal grep command if quoted in docs).

## Auth

- [ ] **Confirm email is ON** for real apps. (This demo has it OFF for learning only — turn it back ON before showing it to a client.)
- [ ] Site URL and redirect URLs in Supabase → Authentication → URL Configuration point at the real production domain (plus `http://localhost:3000/auth/callback` for local dev).
- [ ] Protected pages are guarded twice: middleware/proxy redirect (real HTTP 307 to `/login`) **and** a `getUser()` check inside the page. A page-level `redirect()` alone can be swallowed by prerendering and return 200 with an empty shell.

## Storage

- [ ] Bucket is **private** (Public OFF).
- [ ] Files are stored under `<user_id>/<note_id>/<filename>` so the path itself encodes ownership.
- [ ] Storage policies on `storage.objects` allow upload/read/delete only inside the caller's own folder.
- [ ] Downloads always go through `createSignedUrl` (short expiry, 60s) — never a public URL for private files.

## Verify with two accounts (never trust the dashboard alone)

- [ ] A creates a row; B lists the table → **0 rows**.
- [ ] B selects A's row by id → **0 rows**.
- [ ] B updates/deletes A's row via direct API call → **0 rows affected**.
- [ ] B inserts a row with `user_id` = A's id → **blocked** (`new row violates row-level security policy`).
- [ ] Anonymous (no session) selects the table → **0 rows**.
- [ ] A still sees their own data afterwards (the owner is not locked out).
- [ ] Same six checks for files: B cannot list or download A's files; anon cannot either.
- [ ] Supabase Dashboard → Advisors → Security: **0 RLS errors**. (The "Leaked Password Protection Disabled" warning is a separate, pre-existing item — leave it alone unless you deliberately enable it.)

## After any policy change

- [ ] Re-run the two-account test suite (`scripts/test-rls.mjs`, `scripts/test-storage.mjs`) — both **7/7 PASS**.
- [ ] Re-run the three verification queries above. Do not assume a policy change took effect just because the SQL Editor said "Success".
