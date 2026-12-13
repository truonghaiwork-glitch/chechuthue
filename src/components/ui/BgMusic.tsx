"use client";
// Nhạc nền nhẹ chạy xuyên suốt trang.
// - Thử phát ngay khi vào trang. Chrome/Safari/Firefox thường chặn tự phát có tiếng với khách mới
//   (cho phép khi khách đã từng tương tác nhiều với trang) → bị chặn thì phát ở lần chạm / bấm phím đầu tiên.
//   Cuộn bánh xe hay rê chuột KHÔNG được trình duyệt tính là tương tác, nên không dùng làm mốc.
// - Dùng chung nút loa trên header (lib/sound): tắt loa = dừng nhạc, bật lại = phát tiếp; lựa chọn được nhớ.
// - Tạm lặng khi tab bị ẩn và khi khách bật tiếng một video trên trang, rồi quay lại sau đó.
// - File đã cắt đoạn lặng cuối bài theo sóng âm (141s), vào/ra nhẹ để vòng lặp liền mạch.
import { useEffect, useRef } from "react";
import { sound } from "@/lib/sound";

const SRC = "/audio/nhac-nen-v2.mp3";
const VOLUME = 0.1; // rất nhẹ, chỉ làm nền
const FADE_IN = 2000;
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

    // Lần chạm / bấm phím đầu tiên: mở khoá nếu lần thử tự phát bị chặn
    const evs = ["pointerdown", "keydown", "touchend", "click"] as const;
    const off = () => evs.forEach((e) => window.removeEventListener(e, unlock));
    const unlock = () => {
      off();
      sync();
    };
    evs.forEach((e) => window.addEventListener(e, unlock, { passive: true }));

    // Thử phát ngay khi vào trang
    started = true;
    if (sound.isOn()) {
      el.volume = 0;
      el.play()
        .then(() => {
          off();
          fadeTo(VOLUME, FADE_IN);
        })
        .catch(() => {
          /* bị chặn tự phát → chờ lần tương tác đầu */
        });
    }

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

  return <audio ref={ref} src={SRC} loop preload="auto" aria-hidden className="hidden" />;
}
