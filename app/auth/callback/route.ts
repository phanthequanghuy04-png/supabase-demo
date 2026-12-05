import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Route Handler cho /auth/callback — Supabase redirect tới đây sau khi
// xác nhận email (hoặc OAuth). Đổi `code` lấy session rồi redirect về
// trang đích (mặc định /notes).
// Dashboard đã cấu hình Redirect URL http://localhost:3000/auth/callback.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // `next` cho phép redirect tới trang đã định (vd /notes); mặc định /notes.
  const next = searchParams.get("next") ?? "/notes";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Thiếu code hoặc đổi code lỗi → về /login kèm lý do (thấy lỗi thật).
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
