import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Refresh session mỗi request — chống auth loop (login xong refresh là văng).
// Next.js 16.5: middleware.ts đã deprecated, đổi tên thành proxy.ts
// (migrated 05/12/2026, Day 2). Logic giữ nguyên, chỉ đổi tên file +
// export function middleware -> proxy.
export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh session nếu hết hạn — bắt buộc để Server Component đọc được user.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Route guard: /notes và /tasks yêu cầu đăng nhập.
  // Redirect ở đây (proxy chạy TRƯỚC khi page render) nên trình duyệt
  // nhận HTTP 307 thật. Redirect ở page-level (redirect() trong
  // Server Component) bị prerender bắt lại thành digest NEXT_REDIRECT
  // trong flight data → HTTP trả 200 (đã gặp trên production, Day 5).
  // Page-level redirect vẫn giữ nguyên làm lớp bảo vệ thứ hai.
  const pathname = request.nextUrl.pathname;
  const isProtected =
    pathname === "/notes" ||
    pathname.startsWith("/notes/") ||
    pathname === "/tasks" ||
    pathname.startsWith("/tasks/");
  if (!user && isProtected) {
    return NextResponse.redirect(new URL("/login", request.url), 307);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Chạy trên mọi route trừ:
     * - _next/static, _next/image (file tĩnh)
     * - favicon.ico và các file ảnh
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
