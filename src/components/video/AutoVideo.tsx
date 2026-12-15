"use client";
// Video YouTube nhúng, tự phát (tắt tiếng) khi cuộn tới ≥ 45% và tự dừng khi cuộn qua.
// - Chỉ tải iframe khi sắp tới (đỡ nặng lúc mở trang, nhất là trên mobile); trước đó hiện ảnh poster.
// - Giấu thanh tiêu đề / logo YouTube: iframe cao hơn khung CROP px mỗi đầu → video vẫn nằm trọn giữa khung,
//   các lớp chữ của YouTube rơi vào dải đen bị cắt. Iframe không nhận chuột; mọi điều khiển là nút của mình.
// - Điều khiển bằng postMessage (enablejsapi) — không tải thêm script YouTube.
// - Bật tiếng ở video này → video khác đang có tiếng tự dừng. Giảm chuyển động → không tự phát.
import { useCallback, useEffect, useRef, useState } from "react";
import { VIDEO_SOUND_EVENT } from "@/lib/sound";

const PLAY_EVENT = "chechut-video-play";

const CROP = 80;

export type Clip = { id: string; youtubeId: string; poster: string; title: string; duration: string };

type YtInfo = { playerState?: number; currentTime?: number; duration?: number; muted?: boolean };

function IconSoundOff() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" />
      <path d="m16 9.5 5 5M21 9.5l-5 5" />
    </svg>
  );
}
function IconSoundOn() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </svg>
  );
}
function IconPlay() {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}
function IconExternal() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

export default function AutoVideo({ clip, className = "" }: { clip: Clip; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const ready = useRef(false);
  const want = useRef<"play" | "pause">("pause");
  const [mounted, setMounted] = useState(false);
  const [src, setSrc] = useState("");
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(false);
  const mutedRef = useRef(true);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const send = useCallback((func: string, args: unknown[] = []) => {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");
  }, []);

  // tắt phụ đề: cc_load_policy=0 chưa đủ khi video có phụ đề mặc định / tự động
  // YouTube bật lại phụ đề tự động một lúc sau khi phát / bật tiếng → gỡ ngay và gỡ lặp lại vài lần
  const ccTimers = useRef<number[]>([]);
  const noCaptions = useCallback(() => {
    const off = () => {
      send("setOption", ["captions", "track", {}]);
      send("unloadModule", ["captions"]);
      send("unloadModule", ["cc"]);
    };
    off();
    ccTimers.current.forEach((t) => window.clearTimeout(t));
    ccTimers.current = [400, 1200, 2500, 5000].map((ms) => window.setTimeout(off, ms));
  }, [send]);
  useEffect(() => () => ccTimers.current.forEach((t) => window.clearTimeout(t)), []);

  const play = useCallback(() => {
    want.current = "play";
    if (ready.current) send("playVideo");
  }, [send]);
  const pause = useCallback(() => {
    want.current = "pause";
    if (ready.current) send("pauseVideo");
  }, [send]);

  // dựng URL nhúng ở client (cần origin để YouTube gửi sự kiện về)
  useEffect(() => {
    const id = clip.youtubeId;
    const q = new URLSearchParams({
      enablejsapi: "1",
      origin: window.location.origin,
      mute: "1",
      controls: "0",
      rel: "0",
      playsinline: "1",
      loop: "1",
      playlist: id,
      iv_load_policy: "3",
      disablekb: "1",
      fs: "0",
      cc_load_policy: "0",
      cc_lang_pref: "none",
      hl: "vi",
    });
    setSrc(`https://www.youtube-nocookie.com/embed/${id}?${q.toString()}`);
  }, [clip.youtubeId]);

  // tải iframe khi sắp tới; tự phát/dừng theo mức hiện trên màn hình
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const red = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(red);
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setMounted(true);
          near.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    near.observe(el);
    const vis = new IntersectionObserver(
      ([e]) => {
        const on = e.isIntersecting && e.intersectionRatio >= 0.45;
        if (on && !red) play();
        else if (!on) pause();
      },
      { threshold: [0, 0.45, 0.8] },
    );
    vis.observe(el);
    const onOther = (ev: Event) => {
      if ((ev as CustomEvent<string>).detail !== clip.id && !mutedRef.current) {
        pause();
      }
    };
    window.addEventListener(PLAY_EVENT, onOther);
    return () => {
      near.disconnect();
      vis.disconnect();
      window.removeEventListener(PLAY_EVENT, onOther);
    };
  }, [clip.id, play, pause]);

  // nhận sự kiện từ YouTube + bắt tay "listening" cho tới khi player sẵn sàng
  useEffect(() => {
    if (!mounted) return;
    const f = frame.current;
    if (!f) return;
    const onMsg = (e: MessageEvent) => {
      if (e.source !== f.contentWindow || typeof e.data !== "string") return;
      let data: { event?: string; info?: YtInfo | number };
      try {
        data = JSON.parse(e.data);
      } catch {
        return;
      }
      if (data.event === "onReady" || data.event === "initialDelivery") {
        if (!ready.current) {
          ready.current = true;
          noCaptions();
          send(want.current === "play" ? "playVideo" : "pauseVideo");
        }
      }
      const info = (typeof data.info === "object" && data.info) || null;
      const state = typeof data.info === "number" ? data.info : info?.playerState;
      if (typeof state === "number") {
        setPlaying(state === 1 || state === 3);
        // YouTube nạp phụ đề (kể cả phụ đề tự động) khi bắt đầu phát → gỡ lại mỗi lần phát
        if (state === 1) {
          setStarted(true);
          noCaptions();
        }
      }
      if (info && typeof info.currentTime === "number" && info.duration) setProgress(Math.min(1, info.currentTime / info.duration));
    };
    window.addEventListener("message", onMsg);
    let tries = 0;
    const hello = () => f.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: clip.id, channel: "widget" }), "*");
    const t = window.setInterval(() => {
      if (ready.current || ++tries > 40) return window.clearInterval(t);
      hello();
    }, 250);
    f.addEventListener("load", hello);
    return () => {
      window.removeEventListener("message", onMsg);
      window.clearInterval(t);
      f.removeEventListener("load", hello);
    };
  }, [mounted, clip.id, send, noCaptions]);

  // Video đang phát có tiếng → báo cho nhạc nền web nhường chỗ; tắt tiếng / dừng / xem xong → nhạc nền bật lại
  useEffect(() => {
    const loud = playing && !muted;
    window.dispatchEvent(new CustomEvent(VIDEO_SOUND_EVENT, { detail: { id: clip.id, loud } }));
  }, [playing, muted, clip.id]);
  useEffect(() => () => void window.dispatchEvent(new CustomEvent(VIDEO_SOUND_EVENT, { detail: { id: clip.id, loud: false } })), [clip.id]);

  const toggleSound = () => {
    setMounted(true);
    const next = !muted;
    setMuted(next);
    if (next) send("mute");
    else {
      send("unMute");
      send("setVolume", [100]);
      noCaptions();
      window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: clip.id }));
      play();
    }
  };

  const togglePlay = () => {
    setMounted(true);
    if (playing) pause();
    else {
      // giảm chuyển động: khách tự bấm phát → phát có tiếng luôn
      if (reduced && muted) {
        setMuted(false);
        send("unMute");
      }
      play();
    }
  };

  const showPoster = !started || !playing;

  return (
    <div
      ref={wrap}
      className={`group relative isolate aspect-video overflow-hidden rounded-[18px] bg-brown-deep shadow-[0_30px_60px_-30px_rgb(43_20_11/0.6)] ring-1 ring-brown/10 md:rounded-[22px] ${className}`}
    >
      {mounted && src && (
        <iframe
          ref={frame}
          src={src}
          title={clip.title}
          tabIndex={-1}
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          loading="lazy"
          className="pointer-events-none absolute inset-x-0 w-full border-0"
          style={{ top: -CROP, height: `calc(100% + ${CROP * 2}px)` }}
        />
      )}

      {/* poster: che lớp chữ "Xem trên YouTube / Video khác" lúc chưa phát và lúc dừng */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={clip.poster}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        className={`pointer-events-none absolute inset-0 size-full object-cover transition-opacity duration-500 ${showPoster ? "opacity-100" : "opacity-0"}`}
      />

      {/* cả khung là nút phát/dừng */}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? `Tạm dừng video ${clip.title}` : `Phát video ${clip.title}`}
        className="absolute inset-0 grid cursor-pointer place-items-center focus-visible:outline-offset-[-6px]"
      >
        <span
          aria-hidden
          className={`video-play grid size-16 place-items-center rounded-full bg-red text-cream shadow-[0_14px_30px_-12px_rgb(0_0_0/0.7)] transition-[opacity,transform] duration-300 ease-[var(--ease-out)] md:size-20 ${
            playing ? "scale-90 opacity-0" : "opacity-100"
          }`}
        >
          <span className="translate-x-[2px]">
            <IconPlay />
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={!muted}
        aria-label={muted ? `Bật tiếng video ${clip.title}` : `Tắt tiếng video ${clip.title}`}
        title={muted ? "Bật tiếng" : "Tắt tiếng"}
        className="absolute left-2.5 top-2.5 grid size-11 place-items-center rounded-full bg-brown-deep/70 text-cream shadow-[0_10px_24px_-10px_rgb(0_0_0/0.6)] backdrop-blur-[2px] transition-[background-color,transform] duration-200 hover:bg-brown-deep/85 active:scale-95 md:left-4 md:top-4 md:size-12"
      >
        {muted ? <IconSoundOff /> : <IconSoundOn />}
      </button>

      <a
        href={`https://youtu.be/${clip.youtubeId}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Xem ${clip.title} trên YouTube (mở tab mới)`}
        title="Xem trên YouTube"
        className="absolute right-2.5 top-2.5 grid size-11 place-items-center rounded-full bg-brown-deep/70 text-cream shadow-[0_10px_24px_-10px_rgb(0_0_0/0.6)] backdrop-blur-[2px] transition-[background-color,transform] duration-200 hover:bg-brown-deep/85 active:scale-95 md:right-4 md:top-4 md:size-12"
      >
        <IconExternal />
      </a>

      {muted && !playing && (
        <span aria-hidden className="tabular pointer-events-none absolute bottom-3 right-3 rounded-full bg-brown-deep/70 px-3 py-1 text-[14px] font-semibold text-cream">
          {clip.duration}
        </span>
      )}

      {/* thanh tiến trình mảnh */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-cream/15">
        <span
          className="block h-full origin-left bg-yellow transition-transform duration-500 ease-linear"
          style={{ transform: `scaleX(${progress})` }}
        />
      </span>
    </div>
  );
}
