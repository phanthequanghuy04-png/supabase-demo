# Supabase Demo — Notes & tasks that stay yours

A small learning app that proves one thing: **with Row Level Security done right, the public anon key cannot read anyone else's data.**

- **Live demo:** https://supabase-demo-jade.vercel.app
- **Repo:** https://github.com/phanthequanghuy04-png/supabase-demo (public)
- **Stack:** Next.js 16.5 · TypeScript · Tailwind CSS v4 · Supabase (Auth, Postgres + RLS, Storage) · Vercel

## What it does

Sign up, log in, and keep private notes and tasks. Each user sees only their own data. Notes can have private file attachments. Nothing in the app decides who may see what — **the database does**, through RLS policies. The client only hides buttons; the real permission check lives in Postgres.

## How it was built — 7 days

- **Day 1 — Scaffold:** Next.js 16.5 + TypeScript + Tailwind v4, Supabase clients (`lib/supabase/client.ts` for the browser, `server.ts` for the server), `proxy.ts` (Next.js 16.5 renamed the `middleware` file convention; logic unchanged).
- **Day 2 — Auth:** `/login` + `/signup` (email/password, raw Supabase errors shown), `/auth/callback` route handler (exchanges the code for a session), protected `/notes` (server component calls `getUser()`; not logged in → `redirect('/login')`).
- **Day 3 — Postgres + RLS:** `supabase/migrations/001_init.sql` — tables `notes` and `tasks`, each with `user_id` referencing `auth.users` (`ON DELETE CASCADE`). RLS on both tables, 4 policies each (SELECT / INSERT / UPDATE / DELETE), all owner-only: `(select auth.uid()) = user_id`. UPDATE has both `USING` and `WITH CHECK`, so a user cannot reassign a row to someone else. Indexes on `user_id`.
- **Day 4 — CRUD UI + two-account tests:** `/notes` (list, add, inline edit/delete) and `/tasks` (add, done checkbox, edit/delete). `scripts/test-rls.mjs` runs 7 tests with two test accounts — **7/7 PASS**. First run was **0/7**: not an RLS failure, but missing `GRANT`s. Tables created in the SQL Editor get no privileges by default, so every query failed with `permission denied for table` (42501) before RLS was even reached. The fix (4 GRANT lines) is now part of `001_init.sql`. See `docs/rls-checklist.md`.
- **Day 5 — Storage + deploy:** private bucket `attachments` (Public OFF), files at `<user_id>/<note_id>/<filename>`, 3 policies on `storage.objects` for upload/read/delete of your own files only. Downloads always via `createSignedUrl` (60 s expiry), never a public URL. `scripts/test-storage.mjs` — **7/7 PASS** (see `docs/storage-test-result.md`). Deployed to Vercel (free Hobby) on the production domain above; anonymous `/notes` and `/tasks` return a real HTTP **307** to `/login` via `proxy.ts` (a page-level `redirect()` alone was swallowed by prerendering and returned 200). UI redesigned to a clean standard: hero, proof strip with real numbers, shared header/footer.
- **Day 6 — Break it on purpose:** a separate repo ([supabase-rescue-demo](https://github.com/phanthequanghuy04-png/supabase-rescue-demo)) deliberately reproduced 5 real mistakes and proved each one with evidence: (1) RLS off — user B **could** read user A's note, (2) a hardcoded (fake) service key in the client bundle, (3) deleted middleware — auth loop, (4) broken env vars — deploy fails at runtime, (5) UI-only permission checks — **could not reproduce the leak live in 4 attempts** (dropping policies locks the table down; a permissive policy in the catalog did not make the API leak — recorded honestly in `docs/rescue-evidence.md`). Everything was reverted afterwards; the database was verified safe (0 tables with RLS off, 8 policies, 0 permissive).
- **Day 7 — Checklist + final verification:** `docs/rls-checklist.md` (one page, everything to check before shipping a Supabase app) and this README. Both test suites re-run — **RLS 7/7, Storage 7/7**.

## Test results

| Suite | Result | What it proves |
|---|---|---|
| `scripts/test-rls.mjs` | **7/7 PASS** (re-run Day 7) | B sees 0 rows of A, B cannot read/update/delete A's rows by id or direct API call, B cannot insert with A's `user_id`, anon sees 0 rows, A still sees their own data |
| `scripts/test-storage.mjs` | **7/7 PASS** (re-run Day 7) | A uploads/lists/downloads/deletes their own files; B and anon cannot list or download A's files |

Details: `docs/rls-test-result.md`, `docs/storage-test-result.md`. Both scripts call the Supabase API directly (not through the Vercel app), so they verify the policies on the live project.

## Security notes

- RLS is **on** for every table; 8 policies total (4 on `notes`, 4 on `tasks`), all owner-only; **0 permissive policies**.
- **No service_role key anywhere** — not in the client, not in Vercel env vars, not in git history. The app only ever uses the public anon key + the user's JWT. Adding a service key would bypass all RLS.
- Env vars are exactly two: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (all environments).
- **Confirm email is OFF** in the Supabase project (learning-only — turn it back ON before using this for real clients).
- The "Leaked Password Protection Disabled" warning in Security Advisor is pre-existing and intentionally left untouched.

## Final checks

- [x] App live on the production domain (no Vercel Authentication gate)
- [x] RLS test 7/7, Storage test 7/7 (re-run Day 7)
- [x] No `USING (true)` policy — verified: 0 permissive policies
- [x] No service key in the client or in git history
- [x] Repo public, no real keys in history (`git grep -i "eyJhbGci"` clean)
- [x] Security Advisor: **0 errors** (0 RLS errors); 1 warning — Leaked Password Protection Disabled (pre-existing, intentionally left off for the learning demo)

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Create `.env.local` (gitignored, never commit) with:

```
NEXT_PUBLIC_SUPABASE_URL=<your Supabase project URL>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your anon key>
```

Then run the SQL in `supabase/migrations/001_init.sql` (including the GRANT section at the end) in your Supabase SQL Editor, create the private `attachments` bucket with the storage policies from Day 5, and create two test accounts for the test scripts (emails `huy.demo.a@gmail.com` / `huy.demo.b@gmail.com`; passwords live only in the local gitignored `.test-accounts.json`).

Run the tests:

```bash
node --env-file=.env.local scripts/test-rls.mjs
node --env-file=.env.local scripts/test-storage.mjs
```

## Deploy

Vercel → Add New → Project → import this repo (Next.js). Add the two env vars above for Production + Preview. **Do not add a service_role key.** After deploy, in Supabase → Authentication → URL Configuration set the Site URL to your Vercel domain and add `https://<your-app>.vercel.app/auth/callback` as a redirect URL (keep `http://localhost:3000/auth/callback` for local dev), or login in production will loop.

Note: an older pinned deployment URL (`supabase-demo-ezl9inq97-*.vercel.app`) serves a stale build — the real production domain is the one at the top of this README.
