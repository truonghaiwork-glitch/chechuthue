// Chặn /admin/* khi chưa đăng nhập (trừ /admin/login). Đồng thời làm mới cookie phiên Supabase.
// Có timeout 3s + try/catch để không bao giờ treo hoặc báo 500 khi Supabase tạm ngưng/offline.
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const timedFetch: typeof fetch = (input, init) => {
  const signal = init?.signal ? AbortSignal.any([init.signal, AbortSignal.timeout(3000)]) : AbortSignal.timeout(3000);
  return fetch(input, { ...init, signal });
};

export async function middleware(req: NextRequest) {
  const isLogin = req.nextUrl.pathname.startsWith("/admin/login");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    const out = isLogin ? NextResponse.next() : NextResponse.redirect(new URL("/admin/login", req.url));
    out.headers.set("X-Robots-Tag", "noindex, nofollow");
    return out;
  }
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
    global: { fetch: timedFetch },
  });

  let user = null;
  let offline = false;
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error && /fetch|network|timeout|abort/i.test(error.message)) offline = true;
    user = data?.user ?? null;
  } catch {
    offline = true;
  }

  if (!user && !isLogin) {
    const target = new URL(offline ? "/admin/login?offline=1" : "/admin/login", req.url);
    const redir = NextResponse.redirect(target);
    redir.headers.set("X-Robots-Tag", "noindex, nofollow");
    return redir;
  }
  if (user && isLogin) {
    const redir = NextResponse.redirect(new URL("/admin", req.url));
    redir.headers.set("X-Robots-Tag", "noindex, nofollow");
    return redir;
  }
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = { matcher: ["/admin/:path*"] };
