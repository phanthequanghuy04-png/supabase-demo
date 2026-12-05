This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Changelog

- **05/12/2026 (Day 2 — Auth email/password):** `/login` + `/signup` (Client Components, `signInWithPassword` / `signUp`, lỗi Supabase hiện nguyên văn tiếng Anh), `/auth/callback` Route Handler (đổi `code` lấy session), `/notes` bảo vệ (Server Component gọi `getUser()`, chưa login → `redirect('/login')`, đã login → hiện email + nút Sign out). 2 tài khoản test dùng cả tuần: `huy.demo.a@gmail.com`, `huy.demo.b@gmail.com` (mật khẩu chỉ lưu trong `.test-accounts.json` local, đã gitignore, không commit). Confirm email đang TẮT trong Supabase Dashboard (chỉ để học — **bật lại trước khi demo cho khách**).
- **05/12/2026 (Day 2):** Migrated `middleware.ts` → `proxy.ts` (Next.js 16.5 deprecates the `middleware` file convention; logic unchanged, only the file name and the exported function `middleware` → `proxy`, same `config.matcher`). `npm run build` passes with no middleware deprecation warning; the route table lists it as `ƒ Proxy (Middleware)`.
- **05/12/2026 (Day 3 — Postgres + RLS):** `supabase/migrations/001_init.sql` — bảng `notes` (ghi chú riêng) + `tasks` (việc cần làm, thêm cột `done`), mỗi bảng có `user_id` tham chiếu `auth.users` (`on delete cascade` — xóa user thì xóa luôn dữ liệu của user đó). RLS bật trên cả 2 bảng, mỗi bảng đủ 4 policy (SELECT / INSERT / UPDATE / DELETE) đều so `(select auth.uid()) = user_id` — tức mỗi user chỉ đọc/sửa/xóa được dữ liệu của chính mình; UPDATE có cả USING và WITH CHECK nên không sửa ké được row của người khác. Index trên `user_id` của cả 2 bảng (cột dùng trong policy phải có index). Nói đơn giản: anon key là public, RLS là lớp duy nhất đứng giữa key đó và dữ liệu — không có RLS thì ai biết tên bảng cũng đọc/ghi được hết. **SQL đã chạy live** (Dashboard → SQL Editor, kiểm tra: RLS = true, đủ 8 policy, 0 policy permissive, Security Advisor 0 lỗi). ⚠️ Ngày 4 phát hiện migration thiếu GRANT cho role `anon` / `authenticated` nên mọi query lỗi `permission denied for table` — đã bổ sung GRANT vào cuối file `001_init.sql`, cần chạy 4 dòng đó 1 lần trong SQL Editor rồi chạy lại test Ngày 4.
- **05/12/2026 (Day 4 — CRUD UI + test 2 tài khoản):** Trang `/notes` (list + form thêm + sửa/xóa inline) và `/tasks` (thêm + checkbox done + sửa/xóa), đều là Server Component (auth gate bằng `getUser()`) + Client Component CRUD qua `supabase-js`. **Không có check quyền ở client** ngoài việc ẩn nút — comment trong code ghi rõ quyền thật do RLS quyết định. Script `scripts/test-rls.mjs` (chạy `node --env-file=.env.local scripts/test-rls.mjs`) làm đủ 7 test của kế hoạch; kết quả xem `docs/rls-test-result.md`. Lần chạy đầu: **0/7 PASS** — không phải lỗi RLS mà do thiếu GRANT (xem trên). Chưa làm được: test "cố tình phá 1 policy" (cần Dashboard) và test tay 2 trình duyệt (Chromium trên máy này không gọi được API Supabase).
- **05/12/2026 (Day 5 — Storage + chuẩn bị deploy):** Upload file đính kèm cho note: bucket private `attachments` (Public OFF, tạo trong Dashboard), đường dẫn `<user_id>/<note_id>/<tên-file>`, 3 policy trên `storage.objects` chỉ cho user đó upload/đọc/xóa file trong thư mục mang id của mình. Download LUÔN qua `createSignedUrl` (link có hạn 60 giây), **không dùng URL public** cho file riêng tư. UI: mỗi note có mục Attachments (danh sách file + Attach/Download/Delete). Script `scripts/test-storage.mjs` — **7/7 PASS** (xem `docs/storage-test-result.md`): A upload/list/tải/xóa được file của mình, B và anon không liệt kê/tải được file của A. Lần chạy đầu 4/7 vì bucket + policy chưa được tạo xong lúc đó (browser task tạo sau), không phải lỗi code. Repo GitHub: https://github.com/phanthequanghuy04-png/supabase-demo (public). **KHÔNG dùng service_role key ở đâu cả** — xem mục Deploy bên dưới. Chưa deploy production (Vercel chưa kết nối — xem mục Deploy).
- **05/12/2026 (Day 5 — middleware redirect 307):** Anonymous GET `/notes`/`/tasks` ở production trả HTTP 200 (page-level `redirect()` bị prerender bắt lại thành digest `NEXT_REDIRECT` trong flight data — trình duyệt vẫn về `/login`, không lộ nội dung, nhưng status sai). Fix: route guard trong `proxy.ts` — chưa login mà vào `/notes` hoặc `/tasks` thì `NextResponse.redirect(new URL("/login", request.url), 307)` trước khi page render; check `getUser()` ở page giữ nguyên làm lớp thứ hai. Verify local (dev server): anon `/notes` + `/tasks` → **307 tới /login**, đã login (tài khoản test A) → **200, thấy email của mình**, `npm run build` pass. **Production: fix đã chạy đúng trên deployment mới** (URL nhánh `supabase-demo-git-main-huy-47da.vercel.app`: anon `/notes` + `/tasks` → 307) **nhưng domain chính `supabase-demo-ezl9inq97-huy-47da.vercel.app` vẫn phục vụ bản build cũ** (homepage vẫn chứa chunk/buildId cũ, `/notes`/`/tasks` anon vẫn 200, `X-Vercel-Cache: HIT`) — dù GitHub báo Vercel build success cho cả 2 commit mới (1946468 + 8e8aadc retrigger) và đã chờ hơn 10 phút. Nghi ngờ deployment mới chưa được promote thành Production (cần kiểm tra trong Vercel Dashboard → Deployments). RLS 7/7 + Storage 7/7 trên production vẫn PASS, không có nội dung bảo vệ nào bị lộ. **Sửa (12:40): chẩn đoán "chưa promote" là sai — `supabase-demo-ezl9inq97-huy-47da.vercel.app` là pinned URL của deployment cũ 4687fab (luôn phục vụ bản build cũ); domain production thật là `supabase-demo-jade.vercel.app` (deployment aa1ead1, Current Production, branch main), đã verify ẩn danh: / 200, /login 200, /signup 200, /notes + /tasks → 307 tới /login, không redirect sso-api.**

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy lên Vercel (Ngày 5 — đã deploy)

Trạng thái: **đã deploy Production** trên gói FREE Hobby —
https://supabase-demo-jade.vercel.app — 2 biến môi trường
(`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, cả 3
môi trường, **không có service_role key**), Supabase Dashboard →
Authentication → URL Configuration đã đổi Site URL thành domain Vercel
+ thêm Redirect URL `https://supabase-demo-jade.vercel.app/auth/callback`
(giữ lại `http://localhost:3000/auth/callback` cho dev local).
Lưu ý: URL `https://supabase-demo-ezl9inq97-huy-47da.vercel.app` là pinned
URL của deployment cũ 4687fab (luôn phục vụ bản build cũ), KHÔNG phải
domain production.
Các bước đã làm (ghi lại để deploy lại sau này):

1. Vào vercel.com → Add New → Project → Import repo
   `phanthequanghuy04-png/supabase-demo` (GitHub) → Framework: Next.js.
2. Thêm 2 biến môi trường (Environment Variables) cho cả
   **Production + Preview** (lấy giá trị trong `.env.local` local):
   - `NEXT_PUBLIC_SUPABASE_URL` = URL project Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon key
3. **KHÔNG thêm `SUPABASE_SERVICE_ROLE_KEY`**: key này bypass toàn bộ
   RLS; app này không cần nó (mọi query chạy bằng anon key + JWT của
   user, RLS/policy bảo vệ). Thêm service key vào Vercel = lộ toàn bộ
   database nếu frontend rò rỉ env — app này cố tình không có nó.
4. Bấm Deploy. Sau khi có domain `https://<tên-app>.vercel.app`, quay lại
   Supabase Dashboard → Authentication → URL Configuration: đổi Site URL
   thành domain Vercel + thêm Redirect URL
   `https://<tên-app>.vercel.app/auth/callback` (nếu không, login ở
   production sẽ bị auth loop).
5. Kiểm tra lại trên production: login User A được, tạo note + upload
   file được, User B không thấy note/file của A (chạy lại
   `scripts/test-rls.mjs` + `scripts/test-storage.mjs` với URL production).
