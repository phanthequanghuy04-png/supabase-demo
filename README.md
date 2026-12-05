This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Changelog

- **05/12/2026 (Day 2 — Auth email/password):** `/login` + `/signup` (Client Components, `signInWithPassword` / `signUp`, lỗi Supabase hiện nguyên văn tiếng Anh), `/auth/callback` Route Handler (đổi `code` lấy session), `/notes` bảo vệ (Server Component gọi `getUser()`, chưa login → `redirect('/login')`, đã login → hiện email + nút Sign out). 2 tài khoản test dùng cả tuần: `huy.demo.a@gmail.com`, `huy.demo.b@gmail.com` (mật khẩu chỉ lưu trong `.test-accounts.json` local, đã gitignore, không commit). Confirm email đang TẮT trong Supabase Dashboard (chỉ để học — **bật lại trước khi demo cho khách**).
- **05/12/2026 (Day 2):** Migrated `middleware.ts` → `proxy.ts` (Next.js 16.5 deprecates the `middleware` file convention; logic unchanged, only the file name and the exported function `middleware` → `proxy`, same `config.matcher`). `npm run build` passes with no middleware deprecation warning; the route table lists it as `ƒ Proxy (Middleware)`.
- **05/12/2026 (Day 3 — Postgres + RLS):** `supabase/migrations/001_init.sql` — bảng `notes` (ghi chú riêng) + `tasks` (việc cần làm, thêm cột `done`), mỗi bảng có `user_id` tham chiếu `auth.users` (`on delete cascade` — xóa user thì xóa luôn dữ liệu của user đó). RLS bật trên cả 2 bảng, mỗi bảng đủ 4 policy (SELECT / INSERT / UPDATE / DELETE) đều so `(select auth.uid()) = user_id` — tức mỗi user chỉ đọc/sửa/xóa được dữ liệu của chính mình; UPDATE có cả USING và WITH CHECK nên không sửa ké được row của người khác. Index trên `user_id` của cả 2 bảng (cột dùng trong policy phải có index). Nói đơn giản: anon key là public, RLS là lớp duy nhất đứng giữa key đó và dữ liệu — không có RLS thì ai biết tên bảng cũng đọc/ghi được hết. **SQL đã chạy live** (Dashboard → SQL Editor, kiểm tra: RLS = true, đủ 8 policy, 0 policy permissive, Security Advisor 0 lỗi). ⚠️ Ngày 4 phát hiện migration thiếu GRANT cho role `anon` / `authenticated` nên mọi query lỗi `permission denied for table` — đã bổ sung GRANT vào cuối file `001_init.sql`, cần chạy 4 dòng đó 1 lần trong SQL Editor rồi chạy lại test Ngày 4.
- **05/12/2026 (Day 4 — CRUD UI + test 2 tài khoản):** Trang `/notes` (list + form thêm + sửa/xóa inline) và `/tasks` (thêm + checkbox done + sửa/xóa), đều là Server Component (auth gate bằng `getUser()`) + Client Component CRUD qua `supabase-js`. **Không có check quyền ở client** ngoài việc ẩn nút — comment trong code ghi rõ quyền thật do RLS quyết định. Script `scripts/test-rls.mjs` (chạy `node --env-file=.env.local scripts/test-rls.mjs`) làm đủ 7 test của kế hoạch; kết quả xem `docs/rls-test-result.md`. Lần chạy đầu: **0/7 PASS** — không phải lỗi RLS mà do thiếu GRANT (xem trên). Chưa làm được: test "cố tình phá 1 policy" (cần Dashboard) và test tay 2 trình duyệt (Chromium trên máy này không gọi được API Supabase).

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

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
