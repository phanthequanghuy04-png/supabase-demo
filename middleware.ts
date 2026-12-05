import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Refresh session mỗi request — chống auth loop (login xong refresh là văng).
// LƯU Ý Next.js 16: middleware.ts đã deprecated, Next.js đổi tên thành proxy.ts.
// File này vẫn chạy được trên Next 16.5 (chỉ cảnh báo deprecation), giữ theo
// kế hoạch Day 1; cân nhắc migrate sang proxy.ts ở Day 2+ (đổi tên file +
// export function middleware -> proxy).
export async function middleware(request: NextRequest) {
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
  await supabase.auth.getUser();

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
