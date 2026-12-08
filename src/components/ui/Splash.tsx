"use client";
// Màn hình chờ trước khi vào web: nền Kem + hoạ tiết sóng, logo dương bản bật lên + lắc nhẹ, "Chờ Chút nhé" (chơi chữ tên quán)
// với 3 chấm nhảy và thanh tải kiểu sticker. Khi trang tải xong → một vòng tròn mở rộng từ giữa màn hình (lỗ khoét trên lớp Kem) để lộ web chính.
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
      className={`splash fixed inset-0 z-[300] grid place-items-center bg-cream text-brown ${phase === "opening" ? "is-opening" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Đang tải Chè Chút"
    >
      <div className="pattern-wave pointer-events-none absolute inset-0 opacity-[0.045]" aria-hidden />
      <div className="splash-content relative flex flex-col items-center px-6 text-center">
        <div className="splash-logo relative">
          <Image src="/brand/logo-chinh-duong.svg" alt="Chè Chút" width={220} height={195} priority className="h-[clamp(130px,24vw,200px)] w-auto" />
        </div>
        <p className="mt-6 flex items-baseline gap-0.5 font-display text-[clamp(1.5rem,3.2vw,2rem)] font-extrabold text-red">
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
        <div className="mt-6 h-3.5 w-[min(240px,64vw)] overflow-hidden rounded-full border-2 border-brown bg-paper shadow-[0_3px_0_var(--chut-brown)]" aria-hidden>
          <div className="splash-bar h-full w-full origin-left rounded-full bg-red" />
        </div>
      </div>
    </div>
  );
}
