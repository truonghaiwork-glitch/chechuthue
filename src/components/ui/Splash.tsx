"use client";
// Màn hình chờ mở màn Chè Chút (làm lại 21/12 cho bớt "máy móc": bỏ khung 4 góc, huy hiệu tròn, vòng xoay, tia lấp lánh, thanh nạp).
// Một nhịp duy nhất như cảnh mở logo TVC: giọt chè có trọng lượng rơi xuống → bẹp lại, bắn vài giọt nhỏ →
// gợn sóng elip như mặt nước nhìn nghiêng loang ra → logo dương bản trồi lên từ tâm gợn → chữ viết tay "Ẩm thực chè Huế" hiện dần.
// Chạm màn hình sau ~1s để mở ngay (đồng thời mở khóa audio mobile), hoặc tự mở vòng tròn khi tải xong.
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { sound } from "@/lib/sound";

const KEY = "chechut-splash-seen";
const MIN_MS = 2600; // đủ trọn vẹn nhịp giọt rơi → gợn sóng → logo + chữ
const MAX_MS = 5000; // không bắt khách chờ quá lâu nếu mạng chậm
const SKIP_AFTER_MS = 1050; // cho phép chạm để vào ngay sau khi logo đã hiện rõ

type Phase = "loading" | "opening" | "done";

// 2 vòng gợn: vòng đầu đậm và nhanh, vòng sau mảnh và chậm hơn
const RINGS = ["sp-ring sp-ring-1", "sp-ring sp-ring-2"];

// giọt bắn văng theo đường cong rồi rơi lại mặt nước (dx: văng ngang, h: độ cao, s: cỡ)
const DROPLETS = [
  { dx: -46, h: 54, s: 7, d: "0s" },
  { dx: -20, h: 78, s: 5, d: "0.02s" },
  { dx: 24, h: 70, s: 6, d: "0.01s" },
  { dx: 52, h: 46, s: 5, d: "0.03s" },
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
      {/* Nội dung trung tâm: một sân khấu vuông, tâm là điểm giọt chè chạm mặt nước = tâm logo */}
      <div className="splash-content relative flex flex-col items-center px-6 text-center">
        <div className="sp-stage relative grid place-items-center">
          <div className="sp-water" aria-hidden>
            {RINGS.map((cls) => (
              <div key={cls} className={cls} />
            ))}
            {DROPLETS.map((p) => (
              <span
                key={p.dx}
                className="sp-droplet"
                style={
                  {
                    "--dx": `${p.dx}px`,
                    "--h": `${p.h}px`,
                    width: `${p.s}px`,
                    height: `${p.s}px`,
                    left: `${-p.s / 2}px`,
                    top: `${-p.s / 2}px`,
                    animationDelay: p.d,
                  } as React.CSSProperties
                }
              />
            ))}
            <svg aria-hidden="true" focusable="false" className="sp-drop" viewBox="0 0 28 42" fill="none">
              <path d="M14 1C14 1 1 18.5 1 28a13 13 0 0 0 26 0C27 18.5 14 1 14 1Z" fill="var(--chut-red-deep)" />
              <ellipse cx="9.4" cy="27.5" rx="2.4" ry="4.6" fill="var(--chut-cream)" opacity="0.5" transform="rotate(-14 9.4 27.5)" />
            </svg>
          </div>

          <Image
            src="/brand/logo-chinh-duong.svg"
            alt="Chè Chút"
            width={220}
            height={195}
            priority
            className="sp-logo relative h-auto w-[clamp(176px,44vw,260px)]"
          />
        </div>

        <p className="sp-tagline mt-3 font-script text-[clamp(26px,6.6vw,36px)] leading-tight text-red-deep">
          Ẩm thực chè Huế
        </p>
      </div>

      {/* chân trang: địa chỉ + gợi ý chạm mở nhanh */}
      <div className="splash-footer pointer-events-none absolute bottom-7 sm:bottom-9 flex flex-col items-center gap-1 px-4 text-center">
        <span className="text-[12px] font-medium text-brown-soft">75 Võ Nguyên Giáp · An Cựu, Huế</span>
        {canSkip && phase === "loading" && (
          <span className="splash-skip-hint text-[12px] font-semibold text-red-deep">Chạm để vào ngay</span>
        )}
      </div>
    </div>
  );
}
