import { createBrowserClient } from "@supabase/ssr";

// Browser client — dùng ở Client Component.
// Anon key là public (RLS bảo vệ dữ liệu), KHÔNG bao giờ dùng service_role key ở đây.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
