"use client";
// Nhạc nền nhẹ chạy xuyên suốt trang.
// - Thử phát ngay khi vào trang. Trình duyệt thường chặn tự phát có tiếng với khách mới → bị chặn thì phát ở lần
//   chạm / bấm đầu tiên. Vuốt để cuộn trên điện thoại KHÔNG được tính là tương tác, nên giữ lắng nghe cho tới khi
//   phát được thật sự (trước đây gỡ ngay sau lần chạm đầu → khách vuốt trước thì nhạc vào rất trễ).
// - iPhone/iPad bỏ qua audio.volume (luôn 100%) → trên các máy đó đi qua Web Audio (GainNode) để giữ âm lượng nhẹ và
//   làm mờ vào/ra được. Máy khác dùng audio.volume như bình thường.
// - Dùng chung nút loa trên header (lib/sound): tắt loa = dừng nhạc, bật lại = phát tiếp; lựa chọn được nhớ.
// - Tạm lặng khi tab bị ẩn và khi khách bật tiếng một video trên trang, rồi quay lại sau đó.
// - File đã cắt đoạn lặng cuối bài theo sóng âm (141s), 64kbps (~1,1MB) để điện thoại tải nhanh.
import { useEffect, useRef } from "react";
import { sound, VIDEO_SOUND_EVENT } from "@/lib/sound";

const SRC = "/audio/nhac-nen-v3.mp3";
const VOLUME = 0.1; // rất nhẹ, chỉ làm nền
const FADE_IN = 900;
const FADE_OUT = 600;

type Win = Window & { webkitAudioContext?: typeof AudioContext };

export default function BgMusic() {
  const ref = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let started = false;
    let timer = 0;
    const loudVideos = new Set<HTMLVideoElement>();
    const loudEmbeds = new Set<string>(); // video YouTube (AutoVideo) đang phát có tiếng

    // Máy có chỉnh được audio.volume không (iOS: không)
    el.volume = 0.5;
    const volumeWorks = Math.abs(el.volume - 0.5) < 0.01;
    el.volume = 0;
    let ctx: AudioContext | null = null;
    let gain: GainNode | null = null;
    // tạo Web Audio — chỉ gọi trong lúc khách vừa chạm (trình duyệt mới cho chạy)
    const ensureGraph = () => {
      if (volumeWorks) return;
      if (!ctx) {
        const AC = window.AudioContext ?? (window as Win).webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        gain = ctx.createGain();
        gain.gain.value = 0;
        ctx.createMediaElementSource(el).connect(gain).connect(ctx.destination);
        el.volume = 1;
      }
      if (ctx.state !== "running") void ctx.resume();
    };
    const getVol = () => (gain ? gain.gain.value : el.volume);
    const setVol = (v: number) => {
      if (gain) gain.gain.value = v;
      else el.volume = v;
    };

    // Đổi âm lượng bằng setInterval (không dùng rAF: rAF bị dừng khi khung hình không vẽ, làm kẹt âm lượng ở 0)
    const fadeTo = (target: number, ms: number, done?: () => void) => {
      window.clearInterval(timer);
      const from = getVol();
      const t0 = performance.now();
      timer = window.setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        setVol(from + (target - from) * (1 - Math.pow(1 - k, 3)));
        if (k >= 1) {
          window.clearInterval(timer);
          done?.();
        }
      }, 40);
    };

    const shouldPlay = () => started && sound.isOn() && !document.hidden && loudVideos.size === 0 && loudEmbeds.size === 0;

    const sync = () => {
      if (shouldPlay()) {
        if (el.paused) {
          setVol(0);
          el.play()
            .then(() => {
              off();
              // trong lúc chờ play() có thể một video vừa bật tiếng → kiểm tra lại, đừng tăng âm lượng đè lên
              if (shouldPlay()) fadeTo(VOLUME, FADE_IN);
              else el.pause();
            })
            .catch(() => {});
        } else fadeTo(VOLUME, FADE_IN);
      } else if (!el.paused) {
        fadeTo(0, FADE_OUT, () => {
          if (!shouldPlay()) el.pause();
        });
      }
    };

    // Chạm / bấm: thử phát; chỉ gỡ lắng nghe khi đã phát được (xem sync)
    const evs = ["touchend", "pointerup", "click", "keydown"] as const;
    const off = () => evs.forEach((e) => window.removeEventListener(e, unlock));
    const unlock = () => {
      ensureGraph();
      sync();
    };
    evs.forEach((e) => window.addEventListener(e, unlock, { passive: true }));

    // Thử phát ngay khi vào trang
    started = true;
    if (sound.isOn()) sync();

    // Video trên trang bật tiếng → nhạc nền nhường chỗ
    const onMedia = (e: Event) => {
      const v = e.target;
      if (!(v instanceof HTMLVideoElement)) return;
      if (!v.paused && !v.muted && v.volume > 0) loudVideos.add(v);
      else loudVideos.delete(v);
      sync();
    };
    ["play", "pause", "ended", "volumechange"].forEach((t) => document.addEventListener(t, onMedia, true));
    // Video YouTube nhúng không phát sự kiện media lên trang → AutoVideo tự báo qua VIDEO_SOUND_EVENT
    const onEmbed = (e: Event) => {
      const d = (e as CustomEvent<{ id: string; loud: boolean }>).detail;
      if (!d) return;
      if (d.loud) loudEmbeds.add(d.id);
      else loudEmbeds.delete(d.id);
      sync();
    };
    window.addEventListener(VIDEO_SOUND_EVENT, onEmbed);

    const unsub = sound.subscribe(() => {
      ensureGraph(); // bật loa cũng là một lần chạm
      sync();
    });
    document.addEventListener("visibilitychange", sync);

    return () => {
      off();
      unsub();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
      ["play", "pause", "ended", "volumechange"].forEach((t) => document.removeEventListener(t, onMedia, true));
      window.removeEventListener(VIDEO_SOUND_EVENT, onEmbed);
      el.pause();
      void ctx?.close();
    };
  }, []);

  return <audio ref={ref} src={SRC} loop preload="auto" aria-hidden className="hidden" />;
}
