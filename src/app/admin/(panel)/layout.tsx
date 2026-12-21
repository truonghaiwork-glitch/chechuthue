import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { signOut } from "../actions";
import { AdminNav } from "../ui";

export const metadata: Metadata = { title: "Quản trị", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const sb = await supabaseServer();
  if (!sb) redirect("/admin/login");

  let user = null;
  let isAdmin = false;
  try {
    const res = await sb.auth.getUser();
    user = res.data?.user ?? null;
    if (user) {
      const adm = await sb.rpc("is_admin");
      isAdmin = Boolean(adm.data);
    }
  } catch {
    redirect("/admin/login?offline=1");
  }
  if (!user) redirect("/admin/login");

  return (
    <div className="min-h-[100svh] bg-cream">
      <header className="sticky top-0 z-40 border-b border-brown/10 bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 md:px-6">
          <Link href="/admin" className="flex min-h-10 items-center gap-2.5" aria-label="Bảng quản trị Chè Chút">
            <Image src="/brand/logo-phu-duong.svg" alt="Chè Chút" width={110} height={26} className="h-7 w-auto" />
            <span className="rounded-md bg-paper/80 px-2 py-0.5 text-[12px] font-medium text-brown-soft">
              Quản trị
            </span>
          </Link>

          <AdminNav />

          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-9 items-center rounded-lg px-3 text-[13px] font-medium text-brown-soft transition-colors hover:bg-paper/60 hover:text-brown sm:inline-flex"
            >
              Xem web ↗
            </Link>
            <span
              className="hidden max-w-[180px] truncate text-[13px] text-brown-soft lg:inline-block"
              title={user.email ?? ""}
            >
              {user.email}
            </span>
            <form action={signOut}>
              <button type="submit" className="min-h-9 rounded-lg border border-brown/15 bg-cream px-3 text-[13px] font-medium text-brown transition-colors hover:bg-paper/70">
                Đăng xuất
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-6 md:px-6 md:py-8">
        {isAdmin ? (
          children
        ) : (
          <div className="rounded-card-md border border-red/20 bg-surface p-6 text-red-deep">
            <p className="font-display text-lg font-semibold">Tài khoản chưa được cấp quyền quản trị</p>
            <p className="mt-1 text-[15px]">
              Tài khoản <strong>{user.email}</strong> chưa nằm trong bảng <code className="rounded bg-paper/70 px-1.5 py-0.5">admins</code>. Thêm{" "}
              <code className="rounded bg-paper/70 px-1.5 py-0.5">user_id</code> vào bảng <code className="rounded bg-paper/70 px-1.5 py-0.5">admins</code> trên Supabase để sử dụng trang quản trị.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
