"use client";
// Màn hình chờ trước khi vào web: hình banner "Tưng bừng khai trương" (ghép phẳng từ các lớp banner — scripts/flatten-banner.mjs),
// phóng chậm nhẹ, dải chân có "Chờ Chút nhé" (chơi chữ tên quán) với 3 chấm nhảy và thanh tải. Khi trang tải xong → một vòng tròn mở rộng từ giữa màn hình (lỗ khoét trên lớp Kem) để lộ web chính.
// Chỉ hiện lần đầu trong mỗi phiên trình duyệt (sessionStorage); không JS hoặc giảm chuyển động → bỏ qua/mờ nhanh.
import Image from "next/image";
import { useEffect, useState } from "react";
import { sound } from "@/lib/sound";

const KEY = "chechut-splash-seen";
const MIN_MS = 3000; // màn hình chờ hiện ít nhất 3 giây
const MAX_MS = 5500; // không bắt khách chờ quá lâu nếu mạng chậm

type Phase = "loading" | "opening" | "done";

export default function Splash() {
  const [phase, setPhase] = useState<Phase>("loading");

  useEffect(() => {
    let seen = false;
    try {
      // thêm ?splash vào địa chỉ để xem lại màn hình chờ bất cứ lúc nào
      if (/[?&]splash/.test(window.location.search)) sessionStorage.removeItem(KEY);
      seen = sessionStorage.getItem(KEY) === "1";
    } catch {
      /* chế độ riêng tư */
    }
    if (seen) {
      document.documentElement.classList.remove("splash-active");
      setPhase("done");
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    window.__lenis?.stop();

    const start = performance.now();
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      const wait = Math.max(0, (reduced ? 400 : MIN_MS) - (performance.now() - start));
      window.setTimeout(() => {
        setPhase("opening");
        sound.play("whoosh"); // chỉ kêu nếu khách đã chạm vào trang (chính sách tự phát âm thanh của trình duyệt)
        document.documentElement.classList.remove("splash-active"); // cho Hero bắt đầu vào cảnh
      }, wait);
    };
    if (document.readyState === "complete") open();
    else window.addEventListener("load", open, { once: true });
    const cap = window.setTimeout(open, MAX_MS);

    return () => {
      window.removeEventListener("load", open);
      clearTimeout(cap);
    };
  }, []);

  useEffect(() => {
    if (phase !== "opening") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(
      () => {
        setPhase("done");
        try {
          sessionStorage.setItem(KEY, "1");
        } catch {
          /* bỏ qua */
        }
        document.documentElement.style.overflow = "";
        window.__lenis?.start();
      },
      reduced ? 300 : 1250,
    );
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      className={`splash fixed inset-0 z-[300] overflow-hidden bg-brown-deep text-cream ${phase === "opening" ? "is-opening" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Đang tải Chè Chút"
    >
      {/* Mobile (màn dọc): nền là bản mờ phủ kín, banner đầy đủ nằm giữa. Desktop: banner phủ kín màn hình. */}
      <Image src="/images/banner/banner-flat-1280.webp" alt="" fill sizes="100vw" className="object-cover opacity-60 blur-2xl md:hidden" aria-hidden />
      <div className="splash-art absolute inset-0 grid place-items-center md:block">
        <div className="relative aspect-[16/9] w-full md:absolute md:inset-0 md:aspect-auto">
          <Image
            src="/images/banner/banner-flat-1920.webp"
            alt="Chè Chút tưng bừng khai trương — Ẩm thực Chè Huế"
            fill
            priority
            sizes="100vw"
            className="object-contain md:object-cover"
          />
        </div>
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[42%] bg-[linear-gradient(to_top,var(--chut-brown-deep)_0%,rgb(42_15_8/0.75)_45%,transparent_100%)] md:h-[30%]" />

      <div className="splash-content absolute inset-x-0 bottom-[max(2.5rem,env(safe-area-inset-bottom))] flex flex-col items-center px-6 text-center md:bottom-10">
        <p className="flex items-baseline gap-0.5 font-display text-[clamp(1.4rem,2.6vw,1.9rem)] font-extrabold text-yellow [text-shadow:0_2px_12px_rgb(28_12_6/0.8)]">
          Chờ Chút nhé
          <span className="splash-dot" aria-hidden>
            .
          </span>
          <span className="splash-dot" aria-hidden style={{ animationDelay: "0.15s" }}>
            .
          </span>
          <span className="splash-dot" aria-hidden style={{ animationDelay: "0.3s" }}>
            .
          </span>
        </p>
        <div className="mt-4 h-3 w-[min(260px,64vw)] overflow-hidden rounded-full border-2 border-cream/80 bg-brown-deep/60" aria-hidden>
          <div className="splash-bar h-full w-full origin-left rounded-full bg-yellow" />
        </div>
      </div>
    </div>
  );
}
