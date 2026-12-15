"use client";
// Màn hình chờ trước khi vào web: nền Kem + hoạ tiết sóng. Giống cảnh mở logo của TVC: một giọt chè rơi xuống giữa màn hình
// (góc nhìn từ trên xuống mặt nước) → bắn tia + gợn sóng loang ra phủ kín khung → logo dương bản nổi lên rồi lắc nhẹ,
// "Chờ Chút nhé" (chơi chữ tên quán) với 3 chấm nhảy. Khi trang tải xong → một vòng tròn mở rộng từ giữa màn hình (lỗ khoét trên lớp Kem) để lộ web chính.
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
      className={`splash fixed inset-0 z-[300] grid overflow-hidden place-items-center bg-cream text-brown ${phase === "opening" ? "is-opening" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Đang tải Chè Chút"
    >
      <div className="pattern-wave pointer-events-none absolute inset-0 opacity-[0.045]" aria-hidden />
      <div className="splash-content relative flex flex-col items-center px-6 text-center">
        <div className="relative">
          {/* lớp nước: tâm đặt đúng giữa logo — giọt rơi, tia bắn, gợn sóng, mặt nước loang */}
          <div className="sp-water" aria-hidden>
            <div className="sp-pool" />
            {[0, 0.18, 0.36, 0.56].map((d) => (
              <div key={d} className="sp-ring" style={{ animationDelay: `${0.62 + d}s` }} />
            ))}
            {[0, 60, 120, 180, 240, 300].map((a, i) => (
              <div key={a} className="sp-spray" style={{ "--a": `${a + 20}deg`, "--r": `${54 + (i % 3) * 14}px` } as React.CSSProperties} />
            ))}
            <svg className="sp-drop" viewBox="0 0 22 34">
              <path d="M11 0C11 0 0 15 0 22.5a11 11 0 0 0 22 0C22 15 11 0 11 0Z" fill="currentColor" />
              <ellipse cx="7" cy="22" rx="2.4" ry="4" fill="#fff" opacity=".45" />
            </svg>
          </div>
          <div className="splash-logo relative">
            <Image src="/brand/logo-chinh-duong.svg" alt="Chè Chút" width={220} height={195} priority className="h-[clamp(130px,24vw,200px)] w-auto" />
          </div>
        </div>
        <p className="splash-text relative mt-6 flex items-baseline gap-0.5 font-display text-[clamp(1.5rem,3.2vw,2rem)] font-extrabold text-red">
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
      </div>
    </div>
  );
}
