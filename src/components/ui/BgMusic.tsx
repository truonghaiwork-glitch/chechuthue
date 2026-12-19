"use client";
// Nhạc nền nhẹ chạy xuyên suốt trang — tối ưu cho cả Desktop lẫn Mobile (iOS Safari, Android Chrome, Zalo/FB in-app).
// - Thử tự phát ngay khi vào trang. Nếu trình duyệt mobile chặn tự phát trước lần chạm đầu tiên:
//   1) Báo BGM_BLOCKED_EVENT để nút loa trên header hiện chấm nhịp nhẹ và bật ngay trong 1 chạm (không bị bấm nhầm thành tắt).
//   2) Lắng nghe ở pha capture (touchstart, pointerdown, touchend, click, keydown) để BẤT KỲ cú chạm đầu tiên nào
//      (kể cả bấm đóng PromoPopup có stopPropagation) đều mở khoá và phát nhạc ngay lập tức.
// - Trên iOS (không hỗ trợ chỉnh audio.volume): phát trực tiếp qua thẻ <audio> thuần, KHÔNG bọc qua Web Audio
//   (createMediaElementSource) vì Web Audio trên iOS bị tắt hoàn toàn khi gạt nút im lặng (Silent Switch) ở cạnh máy.
// - Tạm lặng khi tab bị ẩn hoặc khi khách bật tiếng video trên trang, rồi tự phát lại mềm mại.
import { useEffect, useRef } from "react";
import { BGM_BLOCKED_EVENT, BGM_START_EVENT, sound, VIDEO_SOUND_EVENT } from "@/lib/sound";

const SRC = "/audio/nhac-nen-v3.mp3";
const FADE_IN = 800;
const FADE_OUT = 500;

export default function BgMusic() {
  const ref = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let started = false;
    let blocked = false;
    let timer = 0;
    const loudVideos = new Set<HTMLVideoElement>();
    const loudEmbeds = new Set<string>();

    const isMobile = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const targetVolume = isMobile ? 0.22 : 0.12;

    // Kiểm tra máy có chỉnh được audio.volume không (iOS: không -> luôn trả về 1)
    el.volume = 0.5;
    const volumeWorks = Math.abs(el.volume - 0.5) < 0.01;
    el.volume = volumeWorks ? 0 : 1;

    const setBlocked = (next: boolean) => {
      if (blocked === next) return;
      blocked = next;
      window.dispatchEvent(new CustomEvent<boolean>(BGM_BLOCKED_EVENT, { detail: next }));
    };

    const fadeTo = (target: number, ms: number, done?: () => void) => {
      window.clearInterval(timer);
      if (!volumeWorks) {
        done?.();
        return;
      }
      const from = el.volume;
      const t0 = performance.now();
      timer = window.setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        el.volume = Math.max(0, Math.min(1, from + (target - from) * (1 - Math.pow(1 - k, 3))));
        if (k >= 1) {
          window.clearInterval(timer);
          done?.();
        }
      }, 40);
    };

    const shouldPlay = () => started && sound.isOn() && !document.hidden && loudVideos.size === 0 && loudEmbeds.size === 0;

    // Lắng nghe ở pha capture để không bị stopPropagation() trên PromoPopup / nút bấm chặn mất lần chạm đầu
    const evs = ["touchstart", "pointerdown", "touchend", "click", "keydown"] as const;
    const off = () => evs.forEach((e) => window.removeEventListener(e, unlock, true));

    const tryPlay = () => {
      if (!shouldPlay()) return;
      if (!el.paused) {
        setBlocked(false);
        off();
        fadeTo(targetVolume, FADE_IN);
        return;
      }
      el.muted = false;
      if (volumeWorks) el.volume = 0;
      const p = el.play();
      if (p) {
        p.then(() => {
          setBlocked(false);
          off();
          if (shouldPlay()) fadeTo(targetVolume, FADE_IN);
          else el.pause();
        }).catch(() => {
          if (shouldPlay()) setBlocked(true);
        });
      }
    };

    const sync = () => {
      if (shouldPlay()) {
        tryPlay();
      } else {
        setBlocked(false);
        if (!el.paused) {
          fadeTo(0, FADE_OUT, () => {
            if (!shouldPlay()) el.pause();
          });
        }
      }
    };

    const unlock = () => {
      sound.unlock();
      if (shouldPlay() && el.paused) tryPlay();
    };
    evs.forEach((e) => window.addEventListener(e, unlock, { capture: true, passive: true }));

    // Bấm nút loa khi đang bị trình duyệt chặn tự phát → bật nhạc ngay trong 1 chạm
    const onForceStart = () => {
      sound.unlock();
      tryPlay();
    };
    window.addEventListener(BGM_START_EVENT, onForceStart);

    // Thử phát ngay khi vào trang
    started = true;
    if (sound.isOn()) sync();

    const onMedia = (e: Event) => {
      const v = e.target;
      if (!(v instanceof HTMLVideoElement)) return;
      if (!v.paused && !v.muted && v.volume > 0) loudVideos.add(v);
      else loudVideos.delete(v);
      sync();
    };
    ["play", "pause", "ended", "volumechange"].forEach((t) => document.addEventListener(t, onMedia, true));

    const onEmbed = (e: Event) => {
      const d = (e as CustomEvent<{ id: string; loud: boolean }>).detail;
      if (!d) return;
      if (d.loud) loudEmbeds.add(d.id);
      else loudEmbeds.delete(d.id);
      sync();
    };
    window.addEventListener(VIDEO_SOUND_EVENT, onEmbed);

    const unsub = sound.subscribe(() => {
      sync();
    });
    document.addEventListener("visibilitychange", sync);

    return () => {
      off();
      unsub();
      window.clearInterval(timer);
      window.removeEventListener(BGM_START_EVENT, onForceStart);
      document.removeEventListener("visibilitychange", sync);
      ["play", "pause", "ended", "volumechange"].forEach((t) => document.removeEventListener(t, onMedia, true));
      window.removeEventListener(VIDEO_SOUND_EVENT, onEmbed);
      el.pause();
    };
  }, []);

  return <audio ref={ref} src={SRC} loop preload="auto" playsInline aria-hidden className="hidden" />;
}
