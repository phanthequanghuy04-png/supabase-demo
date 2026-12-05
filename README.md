This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Changelog

- **05/12/2026 (Day 2 — Auth email/password):** `/login` + `/signup` (Client Components, `signInWithPassword` / `signUp`, lỗi Supabase hiện nguyên văn tiếng Anh), `/auth/callback` Route Handler (đổi `code` lấy session), `/notes` bảo vệ (Server Component gọi `getUser()`, chưa login → `redirect('/login')`, đã login → hiện email + nút Sign out). 2 tài khoản test dùng cả tuần: `huy.demo.a@gmail.com`, `huy.demo.b@gmail.com` (mật khẩu chỉ lưu trong `.test-accounts.json` local, đã gitignore, không commit). Confirm email đang TẮT trong Supabase Dashboard (chỉ để học — **bật lại trước khi demo cho khách**).
- **05/12/2026 (Day 2):** Migrated `middleware.ts` → `proxy.ts` (Next.js 16.5 deprecates the `middleware` file convention; logic unchanged, only the file name and the exported function `middleware` → `proxy`, same `config.matcher`). `npm run build` passes with no middleware deprecation warning; the route table lists it as `ƒ Proxy (Middleware)`.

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
