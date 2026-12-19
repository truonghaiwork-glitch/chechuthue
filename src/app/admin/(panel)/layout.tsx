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
    <div className="min-h-[100svh] bg-paper">
      <header className="sticky top-0 z-40 border-b border-brown/15 bg-cream/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 md:px-6">
          <Link href="/admin" className="flex min-h-11 items-center gap-2" aria-label="Bảng quản trị Chè Chút">
            <Image src="/brand/logo-phu-duong.svg" alt="Chè Chút" width={110} height={26} className="h-7 w-auto" />
            <span className="rounded-full bg-yellow/80 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.04em] text-brown">
              Admin
            </span>
          </Link>

          <AdminNav />

          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-10 items-center rounded-full px-3 text-[13px] font-bold text-brown-soft transition-colors hover:bg-paper hover:text-brown sm:inline-flex"
            >
              Xem web ↗
            </Link>
            <span
              className="hidden max-w-[180px] truncate rounded-full bg-paper px-3 py-1.5 text-[13px] font-semibold text-brown-soft lg:inline-block"
              title={user.email ?? ""}
            >
              {user.email}
            </span>
            <form action={signOut}>
              <button type="submit" className="btn btn-ghost !min-h-10 !px-3.5 !text-[13px]">
                Đăng xuất
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-7 md:px-6 md:py-9">
        {isAdmin ? (
          children
        ) : (
          <div className="rounded-[18px] border border-red/25 bg-red/10 p-6 text-red-deep">
            <p className="font-display text-lg font-extrabold">Tài khoản chưa được cấp quyền quản trị</p>
            <p className="mt-1 text-[15px]">
              Tài khoản <strong>{user.email}</strong> chưa nằm trong bảng <code className="rounded bg-cream/70 px-1.5 py-0.5">admins</code>. Thêm{" "}
              <code className="rounded bg-cream/70 px-1.5 py-0.5">user_id</code> vào bảng <code className="rounded bg-cream/70 px-1.5 py-0.5">admins</code> trên Supabase để sử dụng trang quản trị.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
