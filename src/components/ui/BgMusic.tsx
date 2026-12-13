"use client";
// Nhạc nền nhẹ chạy xuyên suốt trang.
// - Trình duyệt chặn tự phát có tiếng → nhạc bắt đầu ở lần chạm / bấm phím / cuộn bằng bánh xe đầu tiên, tăng âm từ từ.
// - Dùng chung nút loa trên header (lib/sound): tắt loa = dừng nhạc, bật lại = phát tiếp; lựa chọn được nhớ.
// - Tạm lặng khi tab bị ẩn và khi khách bật tiếng một video trên trang, rồi quay lại sau đó.
// - File chỉ tải sau lần tương tác đầu (preload="none") để không làm chậm lần tải trang.
import { useEffect, useRef } from "react";
import { sound } from "@/lib/sound";

const SRC = "/audio/nhac-nen.mp3";
const VOLUME = 0.22; // nhẹ, nằm dưới tiếng hiệu ứng và tiếng video
const FADE_IN = 2500;
const FADE_OUT = 700;

export default function BgMusic() {
  const ref = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let started = false;
    let timer = 0;
    const loudVideos = new Set<HTMLVideoElement>();

    // Đổi âm lượng bằng setInterval (không dùng rAF: rAF bị dừng khi khung hình không vẽ, làm kẹt âm lượng ở 0)
    const fadeTo = (target: number, ms: number, done?: () => void) => {
      window.clearInterval(timer);
      const from = el.volume;
      const t0 = performance.now();
      timer = window.setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        el.volume = from + (target - from) * (1 - Math.pow(1 - k, 3));
        if (k >= 1) {
          window.clearInterval(timer);
          done?.();
        }
      }, 40);
    };

    const shouldPlay = () => started && sound.isOn() && !document.hidden && loudVideos.size === 0;

    const sync = () => {
      if (shouldPlay()) {
        if (el.paused) {
          el.volume = 0;
          el.play().then(() => fadeTo(VOLUME, FADE_IN)).catch(() => {});
        } else fadeTo(VOLUME, FADE_IN);
      } else if (!el.paused) {
        fadeTo(0, FADE_OUT, () => {
          if (!shouldPlay()) el.pause();
        });
      }
    };

    const start = () => {
      if (started) return;
      started = true;
      off();
      sync();
    };
    const evs = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    const off = () => evs.forEach((e) => window.removeEventListener(e, start));
    evs.forEach((e) => window.addEventListener(e, start, { passive: true }));

    // Video trên trang bật tiếng → nhạc nền nhường chỗ
    const onMedia = (e: Event) => {
      const v = e.target;
      if (!(v instanceof HTMLVideoElement)) return;
      if (!v.paused && !v.muted && v.volume > 0) loudVideos.add(v);
      else loudVideos.delete(v);
      sync();
    };
    ["play", "pause", "ended", "volumechange"].forEach((t) => document.addEventListener(t, onMedia, true));

    const unsub = sound.subscribe(() => sync());
    document.addEventListener("visibilitychange", sync);

    return () => {
      off();
      unsub();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
      ["play", "pause", "ended", "volumechange"].forEach((t) => document.removeEventListener(t, onMedia, true));
      el.pause();
    };
  }, []);

  return <audio ref={ref} src={SRC} loop preload="none" aria-hidden className="hidden" />;
}
