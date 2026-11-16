"use client";
// Màn hình chờ trước khi vào web: nền đỏ brand, logo Chè Chút bật lên + lắc nhẹ, "Đợi Chút nhé" với 3 chấm nhảy
// và thanh tiến trình. Khi trang tải xong → một vòng tròn mở rộng từ giữa màn hình (lỗ khoét trên lớp đỏ) để lộ web chính.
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
      className={`splash fixed inset-0 z-[300] grid place-items-center bg-red text-cream ${phase === "opening" ? "is-opening" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Đang tải Chè Chút"
    >
      <div className="splash-content flex flex-col items-center">
        <div className="splash-logo relative">
          <Image src="/brand/logo-chinh-am.svg" alt="Chè Chút" width={220} height={195} priority className="h-[clamp(120px,22vw,190px)] w-auto" />
        </div>
        <p className="mt-7 flex items-baseline gap-1 font-display text-[clamp(1.2rem,2.6vw,1.6rem)] font-bold">
          Đợi Chút nhé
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
        <div className="mt-5 h-1.5 w-[min(220px,60vw)] overflow-hidden rounded-full bg-cream/25" aria-hidden>
          <div className="splash-bar h-full w-full origin-left rounded-full bg-cream" />
        </div>
      </div>
    </div>
  );
}
