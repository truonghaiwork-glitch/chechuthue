import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabase } from "./env";

/** Tránh treo SSR/API/Admin khi Supabase đang ngủ hoặc mạng chập chờn → tự chuyển sang fallback nhanh */
const timedFetch: typeof fetch = (input, init) => {
  const signal = init?.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(3000)]) : AbortSignal.timeout(3000);
  return fetch(input, { ...init, signal });
};

/** Client theo phiên đăng nhập (cookie) — dùng trong admin, chịu RLS */
export async function supabaseServer() {
  if (!hasSupabase) return null;
  const store = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          /* gọi từ Server Component: bỏ qua, middleware sẽ làm mới cookie */
        }
      },
    },
    global: { fetch: timedFetch },
  });
}

/** Client ẩn danh không cookie — đọc dữ liệu public (menu, nội dung), cache được */
export function supabasePublic() {
  if (!hasSupabase) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false }, global: { fetch: timedFetch } });
}

/** Client service role — CHỈ ở server (API tạo đơn, tra cứu điểm). Không bao giờ import vào client. */
export function supabaseService() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !key) return null;
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false }, global: { fetch: timedFetch } });
}
