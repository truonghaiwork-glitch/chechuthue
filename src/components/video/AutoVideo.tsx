"use client";
// Video tự phát khi cuộn tới (≥ 45% hiện trên màn hình) và tự dừng khi cuộn qua.
// Trình duyệt chỉ cho tự phát khi tắt tiếng, nên video bắt đầu im lặng; nút "Bật tiếng" để nghe.
// Đang phát có tiếng mà video khác bắt đầu → video này tự dừng. Giảm chuyển động → không tự phát.
import { useEffect, useRef, useState } from "react";

const PLAY_EVENT = "chechut-video-play";

export type Clip = { id: string; src: string; poster: string; title: string; duration: string };

function IconSoundOff() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" />
      <path d="m16 9.5 5 5M21 9.5l-5 5" />
    </svg>
  );
}
function IconSoundOn() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </svg>
  );
}

export default function AutoVideo({ clip, loop = true, className = "" }: { clip: Clip; loop?: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [muted, setMuted] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const v = ref.current;
    const el = wrap.current;
    if (!v || !el) return;
    const red = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(red);

    // gần tới thì mới tải video để không làm nặng lúc mở trang
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          v.preload = "auto";
          near.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    near.observe(el);

    const vis = new IntersectionObserver(
      ([e]) => {
        if (red) return;
        if (e.isIntersecting && e.intersectionRatio >= 0.45) {
          void v.play().catch(() => {
            /* trình duyệt chặn tự phát: để khách tự bấm */
          });
        } else {
          v.pause();
        }
      },
      { threshold: [0, 0.45, 0.8] },
    );
    vis.observe(el);

    const onOther = (ev: Event) => {
      if ((ev as CustomEvent<string>).detail !== clip.id && !v.muted) v.pause();
    };
    window.addEventListener(PLAY_EVENT, onOther);
    return () => {
      near.disconnect();
      vis.disconnect();
      window.removeEventListener(PLAY_EVENT, onOther);
    };
  }, [clip.id]);

  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) {
      window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: clip.id }));
      void v.play().catch(() => {});
    }
  };

  return (
    <div ref={wrap} className={`group relative aspect-video overflow-hidden rounded-[22px] bg-ink shadow-[0_30px_60px_-30px_rgb(39_68_96/0.6)] ring-1 ring-navy/10 ${className}`}>
      <video
        ref={ref}
        className="absolute inset-0 size-full object-cover"
        src={clip.src}
        poster={clip.poster}
        muted
        loop={loop}
        playsInline
        controls={reduced || !muted}
        preload="metadata"
        aria-label={clip.title}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
      />
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={!muted}
        aria-label={muted ? `Bật tiếng video ${clip.title}` : `Tắt tiếng video ${clip.title}`}
        className={`absolute left-3 top-3 inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-bold shadow-[0_10px_24px_-10px_rgb(0_0_0/0.6)] transition-[background-color,color] duration-200 md:left-4 md:top-4 ${
          muted ? "bg-red text-cream hover:bg-red-deep" : "bg-cream/90 text-navy hover:bg-cream"
        }`}
      >
        {muted ? <IconSoundOff /> : <IconSoundOn />}
        {muted ? "Bật tiếng" : "Tắt tiếng"}
      </button>
      {muted && (
      <span aria-hidden className="tabular pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink/70 px-3 py-1 text-[14px] font-semibold text-cream transition-opacity group-hover:opacity-0">
        {clip.duration}
      </span>
      )}
    </div>
  );
}
