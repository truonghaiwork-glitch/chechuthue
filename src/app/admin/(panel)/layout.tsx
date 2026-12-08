import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { signOut } from "../actions";

export const metadata: Metadata = { title: "Quản trị", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const TABS = [
  { href: "/admin", label: "Đơn hàng" },
  { href: "/admin/menu", label: "Menu" },
  { href: "/admin/content", label: "Nội dung" },
  { href: "/admin/loyalty", label: "Tích điểm" },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const sb = await supabaseServer();
  if (!sb) redirect("/admin/login");
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: isAdmin } = await sb.rpc("is_admin");

  return (
    <div className="min-h-[100svh] bg-paper">
      <header className="border-b border-brown/15 bg-cream">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 md:px-6">
          <Link href="/" className="flex min-h-11 items-center" aria-label="Xem trang chủ">
            <Image src="/brand/logo-phu-duong.svg" alt="Chè Chút" width={110} height={26} className="h-7 w-auto" />
          </Link>
          <nav aria-label="Quản trị" className="order-3 -mx-1 flex w-full gap-1 overflow-x-auto md:order-none md:w-auto">
            {TABS.map((t) => (
              <Link key={t.href} href={t.href} className="inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-[15px] font-semibold text-brown hover:bg-red/10">
                {t.label}
              </Link>
            ))}
          </nav>
          <form action={signOut} className="ml-auto flex items-center gap-3">
            <span className="hidden text-[14px] text-brown-soft sm:inline">{user.email}</span>
            <button type="submit" className="btn btn-ghost !min-h-10 !px-4 !text-[14px]">
              Đăng xuất
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-[1200px] px-4 py-8 md:px-6">
        {isAdmin ? (
          children
        ) : (
          <p className="rounded-[14px] bg-red/10 p-5 text-red-deep">
            Tài khoản {user.email} chưa nằm trong bảng <code>admins</code>. Thêm user_id vào bảng admins (xem README) để dùng trang quản trị.
          </p>
        )}
      </main>
    </div>
  );
}
