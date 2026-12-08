import type { Metadata } from "next";
import Image from "next/image";
import { hasSupabase } from "@/lib/supabase/env";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Đăng nhập quản trị", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="grid min-h-[100svh] place-items-center bg-paper px-4 py-12">
      <div className="w-full max-w-[400px] rounded-[24px] bg-cream p-8 shadow-[0_24px_60px_-30px_rgb(43_20_11/0.5)]">
        <Image src="/brand/logo-phu-duong.svg" alt="Chè Chút" width={132} height={31} className="h-8 w-auto" />
        <h1 className="mt-6 font-display text-3xl font-extrabold text-brown">Quản trị nhà Chút</h1>
        <p className="mt-1 text-[15px] text-brown-soft">Chỉ dành cho 2 tài khoản được cấp sẵn.</p>
        {hasSupabase ? (
          <LoginForm />
        ) : (
          <p className="mt-6 rounded-[12px] bg-red/10 p-4 text-[15px] text-red-deep">
            Chưa cấu hình Supabase. Thêm NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY (xem web/README.md) rồi khởi động lại.
          </p>
        )}
      </div>
    </main>
  );
}
