"use client";
// Màn hình chờ mở màn Chè Chút: nền Kem ấm có chiều sâu + khung viền nét mảnh kiểu Huế.
// Giọt chè bóng mịn rơi xuống tâm → gợn sóng đồng tâm đỏ cam & vàng mật loang ra →
// huy hiệu logo Chè Chút nổi lên kèm vệt sáng lụa + chữ viết tay "Ẩm thực Chè Huế" + "Chờ Chút nhé..."
// và thanh nạp mảnh. Chạm màn hình sau 1.1s để mở ngay (đồng thời mở khóa audio mobile), hoặc tự mở vòng tròn khi tải xong.
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { sound } from "@/lib/sound";

const KEY = "chechut-splash-seen";
const MIN_MS = 2600; // đủ trọn vẹn nhịp giọt rơi → gợn sóng → logo + chữ
const MAX_MS = 5000; // không bắt khách chờ quá lâu nếu mạng chậm
const SKIP_AFTER_MS = 1050; // cho phép chạm để vào ngay sau khi logo đã hiện rõ

type Phase = "loading" | "opening" | "done";

const RINGS = [
  { delay: "0.50s", cls: "sp-ring sp-ring-1" },
  { delay: "0.61s", cls: "sp-ring sp-ring-2" },
  { delay: "0.74s", cls: "sp-ring sp-ring-3" },
];

const SPRAYS = [
  { a: 18, r: 62, s: 10, gold: false },
  { a: 62, r: 78, s: 7, gold: true },
  { a: 108, r: 58, s: 9, gold: false },
  { a: 155, r: 74, s: 6, gold: true },
  { a: 202, r: 64, s: 10, gold: false },
  { a: 248, r: 80, s: 7, gold: true },
  { a: 294, r: 60, s: 8, gold: false },
  { a: 336, r: 72, s: 6, gold: true },
];

export default function Splash() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [canSkip, setCanSkip] = useState(false);
  const openNowRef = useRef<(() => void) | null>(null);

  const handleSkip = useCallback(() => {
    if (!canSkip || phase !== "loading") return;
    openNowRef.current?.();
  }, [canSkip, phase]);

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
    let openTimer: number | undefined;

    const triggerOpen = () => {
      if (opened) return;
      opened = true;
      if (openTimer !== undefined) clearTimeout(openTimer);
      setPhase("opening");
      sound.play("whoosh");
      document.documentElement.classList.remove("splash-active");
    };
    openNowRef.current = triggerOpen;

    const scheduleOpen = () => {
      if (opened) return;
      const wait = Math.max(0, (reduced ? 350 : MIN_MS) - (performance.now() - start));
      openTimer = window.setTimeout(triggerOpen, wait);
    };

    const skipTimer = window.setTimeout(() => setCanSkip(true), reduced ? 150 : SKIP_AFTER_MS);
    if (document.readyState === "complete") scheduleOpen();
    else window.addEventListener("load", scheduleOpen, { once: true });
    const cap = window.setTimeout(triggerOpen, MAX_MS);

    return () => {
      window.removeEventListener("load", scheduleOpen);
      clearTimeout(cap);
      clearTimeout(skipTimer);
      if (openTimer !== undefined) clearTimeout(openTimer);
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
      reduced ? 280 : 1120,
    );
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      onClick={handleSkip}
      className={`splash fixed inset-0 z-[300] grid overflow-hidden place-items-center bg-cream text-brown ${
        phase === "opening" ? "is-opening" : ""
      } ${canSkip && phase === "loading" ? "cursor-pointer" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Đang tải Chè Chút"
    >
      {/* Nền Kem ấm nhiều lớp: radial vignette ấm + hoạ tiết sóng trượt dịu */}
      <div className="splash-bg-vignette pointer-events-none absolute inset-0" aria-hidden />
      <div className="splash-pattern pointer-events-none absolute inset-0" aria-hidden />

      {/* Khung viền mảnh kiểu nhãn di sản Huế ở 4 mép */}
      <div className="splash-frame pointer-events-none absolute inset-3 sm:inset-5 rounded-[22px] border border-brown/12" aria-hidden>
        <span className="splash-corner splash-corner-tl" />
        <span className="splash-corner splash-corner-tr" />
        <span className="splash-corner splash-corner-bl" />
        <span className="splash-corner splash-corner-br" />
      </div>

      {/* Nội dung trung tâm */}
      <div className="splash-content relative flex flex-col items-center px-6 text-center">
        <div className="relative grid place-items-center">
          {/* Lớp nước & ánh sáng đặt đúng tâm logo */}
          <div className="sp-water" aria-hidden>
            <div className="sp-pool" />
            <div className="sp-glow" />
            {RINGS.map((r) => (
              <div key={r.delay} className={r.cls} style={{ animationDelay: r.delay }} />
            ))}
            {SPRAYS.map((s) => (
              <div
                key={s.a}
                className={`sp-spray ${s.gold ? "sp-spray-gold" : ""}`}
                style={
                  {
                    "--a": `${s.a}deg`,
                    "--r": `${s.r}px`,
                    width: `${s.s}px`,
                    height: `${s.s}px`,
                    left: `${-s.s / 2}px`,
                    top: `${-s.s / 2}px`,
                  } as React.CSSProperties
                }
              />
            ))}
            <svg className="sp-drop" viewBox="0 0 28 42" fill="none">
              <defs>
                <linearGradient id="sp-drop-grad" x1="14" y1="2" x2="14" y2="40" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ffc93c" />
                  <stop offset="32%" stopColor="#dd5323" />
                  <stop offset="100%" stopColor="#9e2a0c" />
                </linearGradient>
              </defs>
              <path d="M14 1C14 1 1 18.5 1 28a13 13 0 0 0 26 0C27 18.5 14 1 14 1Z" fill="url(#sp-drop-grad)" />
              <ellipse cx="9.2" cy="27" rx="2.6" ry="5" fill="#fff4dc" opacity="0.58" transform="rotate(-14 9.2 27)" />
              <circle cx="11.5" cy="18.5" r="1.3" fill="#fff4dc" opacity="0.6" />
            </svg>
          </div>

          {/* Huy hiệu tròn sứ kem + vòng nét mảnh xoay chậm + logo + vệt sáng lụa */}
          <div className="splash-badge relative grid place-items-center">
            <svg className="sp-halo pointer-events-none absolute" viewBox="0 0 260 260" fill="none" aria-hidden>
              <circle cx="130" cy="130" r="122" stroke="#b23a15" strokeOpacity="0.22" strokeWidth="1.25" strokeDasharray="4 7" />
              <circle cx="130" cy="130" r="112" stroke="#ffc93c" strokeOpacity="0.45" strokeWidth="1" />
            </svg>

            {/* 3 tia lấp lánh 4 cánh nở đúng lúc logo đáp xuống */}
            <svg className="sp-sparkle sp-sparkle-1 pointer-events-none absolute" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path d="M10 0L12.2 7.8L20 10L12.2 12.2L10 20L7.8 12.2L0 10L7.8 7.8L10 0Z" fill="#ffc93c" />
            </svg>
            <svg className="sp-sparkle sp-sparkle-2 pointer-events-none absolute" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path d="M10 0L12.2 7.8L20 10L12.2 12.2L10 20L7.8 12.2L0 10L7.8 7.8L10 0Z" fill="#dd5323" />
            </svg>
            <svg className="sp-sparkle sp-sparkle-3 pointer-events-none absolute" viewBox="0 0 20 20" fill="none" aria-hidden>
              <path d="M10 0L12.2 7.8L20 10L12.2 12.2L10 20L7.8 12.2L0 10L7.8 7.8L10 0Z" fill="#ffc93c" />
            </svg>

            <div className="splash-logo relative grid aspect-square w-[clamp(164px,32vw,236px)] place-items-center overflow-hidden rounded-full bg-cream/92 p-6 sm:p-8 shadow-[0_18px_45px_rgba(72,25,12,0.12),inset_0_1px_0_rgba(255,255,255,0.88)] ring-1 ring-brown/10">
              <Image
                src="/brand/logo-chinh-duong.svg"
                alt="Chè Chút"
                width={220}
                height={195}
                priority
                className="relative z-10 h-auto w-[84%] drop-shadow-[0_6px_12px_rgba(72,25,12,0.1)]"
              />
              <span className="sp-glint pointer-events-none absolute inset-y-0 -left-1/2 z-20 w-1/2" aria-hidden />
            </div>
          </div>
        </div>

        {/* Tagline viết tay di sản Huế */}
        <div className="splash-tagline mt-6 flex items-center gap-3">
          <span className="h-[1.5px] w-7 rounded-full bg-red/35" aria-hidden />
          <span className="font-script text-[clamp(1.25rem,2.8vw,1.65rem)] leading-none text-brown-soft">
            Ẩm thực Chè Huế
          </span>
          <span className="h-[1.5px] w-7 rounded-full bg-red/35" aria-hidden />
        </div>

        {/* Dòng chào chơi chữ "Chờ Chút nhé..." */}
        <p className="splash-text relative mt-2 flex items-baseline gap-0.5 font-display text-[clamp(1.35rem,3vw,1.85rem)] font-extrabold tracking-[-0.01em] text-red-deep">
          Chờ Chút nhé
          <span className="splash-dot" aria-hidden>
            .
          </span>
          <span className="splash-dot" aria-hidden style={{ animationDelay: "0.14s" }}>
            .
          </span>
          <span className="splash-dot" aria-hidden style={{ animationDelay: "0.28s" }}>
            .
          </span>
        </p>

        {/* Thanh nạp mảnh màu chuyển sắc đỏ cam → vàng mật */}
        <div className="splash-progress mt-4 h-1.5 w-36 overflow-hidden rounded-full bg-brown/10 ring-1 ring-brown/5" aria-hidden>
          <div className="splash-progress-bar h-full rounded-full" />
        </div>
      </div>

      {/* Dấu ấn địa chỉ chân trang + gợi ý chạm mở nhanh */}
      <div className="splash-footer pointer-events-none absolute bottom-6 sm:bottom-8 flex flex-col items-center gap-1 px-4 text-center">
        <span className="text-[11px] font-semibold tracking-[0.14em] uppercase text-brown-soft/75">
          75 Võ Nguyên Giáp · An Cựu, Huế
        </span>
        {canSkip && phase === "loading" && (
          <span className="splash-skip-hint text-[11px] font-medium text-red-deep/75">
            Chạm màn hình để vào ngay
          </span>
        )}
      </div>
    </div>
  );
}
