import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { hasSupabase } from "@/lib/supabase/env";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Đăng nhập quản trị", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ offline?: string }> }) {
  const { offline } = await searchParams;
  return (
    <main className="relative grid min-h-[100svh] place-items-center overflow-hidden bg-paper px-4 py-12">
      <div className="pattern-wave pointer-events-none absolute inset-0 opacity-[0.045]" aria-hidden />
      <div className="relative w-full max-w-[420px]">
        <div className="rounded-[24px] border-2 border-brown/15 bg-cream p-7 shadow-[0_24px_60px_-30px_rgb(43_20_11/0.45)] sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <Image src="/brand/logo-phu-duong.svg" alt="Chè Chút" width={132} height={31} className="h-8 w-auto" />
            <span className="rounded-full bg-yellow/75 px-3 py-1 text-[12px] font-extrabold uppercase tracking-[0.04em] text-brown">
              Admin
            </span>
          </div>
          <h1 className="mt-6 font-display text-[28px] font-extrabold leading-tight text-brown">Quản trị nhà Chút</h1>
          <p className="mt-1 text-[14px] text-brown-soft">Quản lý đơn hàng, menu, tích điểm và nội dung trang chủ.</p>

          {offline === "1" && (
            <p role="alert" className="mt-4 rounded-[12px] border border-red/25 bg-red/10 px-3.5 py-2.5 text-[14px] font-medium text-red-deep">
              Không kết nối được máy chủ Supabase lúc này. Kiểm tra lại kết nối mạng hoặc trạng thái dự án Supabase rồi thử đăng nhập lại.
            </p>
          )}

          {hasSupabase ? (
            <LoginForm />
          ) : (
            <div className="mt-5 rounded-[14px] border border-red/25 bg-red/10 p-4 text-[14px] leading-relaxed text-red-deep">
              <p className="font-bold">Chưa cấu hình Supabase</p>
              <p className="mt-1">
                Thêm <code className="rounded bg-cream/70 px-1 py-0.5 text-[13px]">NEXT_PUBLIC_SUPABASE_URL</code> và{" "}
                <code className="rounded bg-cream/70 px-1 py-0.5 text-[13px]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> vào{" "}
                <code className="rounded bg-cream/70 px-1 py-0.5 text-[13px]">.env.local</code> rồi khởi động lại.
              </p>
            </div>
          )}
        </div>
        <div className="mt-4 text-center">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-[14px] font-semibold text-brown-soft transition-colors hover:text-brown"
          >
            ← Quay về trang chủ Chè Chút
          </Link>
        </div>
      </div>
    </main>
  );
}
