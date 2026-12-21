"use client";
// Video YouTube nhúng, tự phát (tắt tiếng) khi cuộn tới ≥ 45% và tự dừng khi cuộn qua.
// - Chỉ tải iframe khi sắp tới (đỡ nặng lúc mở trang, nhất là trên mobile); trước đó hiện ảnh poster.
// - Giấu thanh tiêu đề / logo YouTube: iframe cao hơn khung CROP px mỗi đầu → video vẫn nằm trọn giữa khung,
//   các lớp chữ của YouTube rơi vào dải đen bị cắt. Iframe không nhận chuột; mọi điều khiển là nút của mình.
// - Điều khiển bằng postMessage (enablejsapi) — không tải thêm script YouTube.
// - Bật tiếng ở video này → video khác đang có tiếng tự dừng. Giảm chuyển động → không tự phát.
// - Tự bật tiếng khi cuộn tới (tiếng tăng dần), cuộn qua thì tiếng nhỏ dần rồi tắt + dừng; nhạc nền web tự nhường /
//   quay lại qua VIDEO_SOUND_EVENT (BgMusic). Không tự bật khi: khách tắt loa trên header, khách tự tắt tiếng video
//   này, giảm chuyển động, hoặc trình duyệt chặn. Trình duyệt chỉ cho phát tiếng sau lần chạm/bấm đầu tiên → nếu
//   khách chưa chạm thì giữ tắt tiếng và bật ở lần chạm/bấm đầu tiên khi video đang trên màn hình.
import { useCallback, useEffect, useRef, useState } from "react";
import { sound, VIDEO_SOUND_EVENT } from "@/lib/sound";

type Nav = Navigator & { userActivation?: { hasBeenActive: boolean } };

const PLAY_EVENT = "chechut-video-play";

const CROP = 80;

export type Clip = { id: string; youtubeId: string; poster: string; title: string; duration: string };

type YtInfo = { playerState?: number; currentTime?: number; duration?: number; muted?: boolean };

function IconSoundOff() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" />
      <path d="m16 9.5 5 5M21 9.5l-5 5" />
    </svg>
  );
}
function IconSoundOn() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </svg>
  );
}
function IconPlay() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  );
}
function IconExternal() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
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
  const [inViewState, setInViewState] = useState(false);
  const [started, setStarted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(false);
  const mutedRef = useRef(true);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);
  const inView = useRef(false);
  const reducedRef = useRef(false);
  const userMuted = useRef(false); // khách tự tắt tiếng video này → không tự bật lại
  const autoBlocked = useRef(false); // trình duyệt không cho bật tiếng tự động → thôi, giữ phát không tiếng
  const pendingSound = useRef(false); // muốn bật tiếng nhưng player chưa sẵn sàng
  const lastState = useRef(-1);
  const volTimer = useRef(0);
  const vol = useRef(100);
  const checkTimer = useRef(0);

  const send = useCallback((func: string, args: unknown[] = []) => {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");
  }, []);

  // đổi âm lượng YouTube từ từ (setInterval, không rAF để không kẹt khi tab không vẽ)
  const fadeVol = useCallback(
    (to: number, ms: number, done?: () => void) => {
      window.clearInterval(volTimer.current);
      const from = vol.current;
      const t0 = performance.now();
      volTimer.current = window.setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        vol.current = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
        send("setVolume", [vol.current]);
        if (k >= 1) {
          window.clearInterval(volTimer.current);
          done?.();
        }
      }, 50);
    },
    [send],
  );
  useEffect(
    () => () => {
      window.clearInterval(volTimer.current);
      window.clearTimeout(checkTimer.current);
    },
    [],
  );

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

  // bật tiếng ngay trên player (tiếng tăng dần); nếu trình duyệt chặn, YouTube sẽ dừng video → quay về phát không tiếng
  const unmuteNow = useCallback(() => {
    pendingSound.current = false;
    vol.current = 0;
    send("setVolume", [0]);
    send("unMute");
    noCaptions();
    fadeVol(100, 700);
    window.clearTimeout(checkTimer.current);
    checkTimer.current = window.setTimeout(() => {
      if (want.current === "play" && !mutedRef.current && lastState.current === 2) {
        autoBlocked.current = true;
        setMuted(true);
        send("mute");
        send("setVolume", [100]);
        vol.current = 100;
        send("playVideo");
      }
    }, 1500);
  }, [send, noCaptions, fadeVol]);

  // cuộn tới → tự bật tiếng (nếu được phép). Chỉ gửi unMute khi YouTube đã thực sự vào trạng thái đang phát (state === 1),
  // tránh gửi unMute sớm lúc iframe mới nạp (khiến YouTube bỏ qua lệnh hoặc tự dừng trên các video nằm sâu như Viral clip).
  const autoSoundOn = useCallback(() => {
    if (!inView.current || !mutedRef.current) return;
    if (reducedRef.current || !sound.isOn() || userMuted.current || autoBlocked.current) return;
    if ((navigator as Nav).userActivation?.hasBeenActive === false) return; // chưa chạm trang → chờ lần chạm đầu
    mutedRef.current = false;
    setMuted(false);
    window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: clip.id }));
    if (ready.current && lastState.current === 1) unmuteNow();
    else pendingSound.current = true;
  }, [clip.id, unmuteNow]);

  // cuộn qua → tiếng nhỏ dần rồi tắt, dừng video (nhạc nền tự quay lại)
  const autoSoundOff = useCallback(() => {
    pendingSound.current = false;
    window.clearTimeout(checkTimer.current);
    if (mutedRef.current || !ready.current) {
      if (!mutedRef.current) {
        mutedRef.current = true;
        setMuted(true);
      }
      pause();
      return;
    }
    want.current = "pause";
    fadeVol(0, 350, () => {
      send("mute");
      send("pauseVideo");
      vol.current = 100;
      send("setVolume", [100]);
      mutedRef.current = true;
      setMuted(true);
    });
  }, [fadeVol, pause, send]);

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
    reducedRef.current = red;
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setMounted(true);
          near.disconnect();
        }
      },
      { rootMargin: "1000px 0px" },
    );
    near.observe(el);
    const vis = new IntersectionObserver(
      ([e]) => {
        const on = e.isIntersecting && e.intersectionRatio >= 0.45;
        if (on && !red) {
          const entering = !inView.current;
          inView.current = true;
          setInViewState(true);
          setMounted(true);
          play();
          if (entering) autoSoundOn();
        } else if (!on) {
          const leaving = inView.current;
          inView.current = false;
          setInViewState(false);
          if (leaving) autoSoundOff();
          else pause();
        }
      },
      { threshold: [0, 0.45, 0.8] },
    );
    vis.observe(el);
    const onOther = (ev: Event) => {
      if ((ev as CustomEvent<string>).detail !== clip.id && !mutedRef.current) {
        autoSoundOff();
      }
    };
    window.addEventListener(PLAY_EVENT, onOther);
    // khách chưa chạm trang lúc cuộn tới → bật tiếng ở lần chạm/bấm đầu tiên (bấm ngay trên video thì để nút của video xử lý)
    const onGesture = (ev: Event) => {
      if (ev.target instanceof Node && el.contains(ev.target)) return;
      autoSoundOn();
    };
    const gestures = ["touchstart", "pointerdown", "keydown", "touchend"] as const;
    gestures.forEach((g) => window.addEventListener(g, onGesture, { capture: true, passive: true }));
    // loa trên header: tắt → video cũng tắt tiếng; bật lại → video đang trên màn hình có tiếng lại
    const unsub = sound.subscribe((onSound) => {
      if (!onSound && !mutedRef.current) {
        mutedRef.current = true;
        setMuted(true);
        send("mute");
      } else if (onSound) autoSoundOn();
    });
    return () => {
      near.disconnect();
      vis.disconnect();
      window.removeEventListener(PLAY_EVENT, onOther);
      gestures.forEach((g) => window.removeEventListener(g, onGesture, true));
      unsub();
    };
  }, [clip.id, play, pause, autoSoundOn, autoSoundOff, send]);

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
        lastState.current = state;
        setPlaying(state === 1 || state === 3);
        // YouTube nạp phụ đề (kể cả phụ đề tự động) khi bắt đầu phát → gỡ lại mỗi lần phát;
        // đồng thời mở tiếng đúng thời điểm video đã thực sự chạy (state === 1) để YouTube không bỏ qua lệnh unMute
        if (state === 1) {
          setStarted(true);
          noCaptions();
          if (pendingSound.current && !mutedRef.current) unmuteNow();
          else if (!mutedRef.current && info?.muted === true && !userMuted.current && !autoBlocked.current) unmuteNow();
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
  }, [mounted, clip.id, send, noCaptions, unmuteNow]);

  // Video đang trong màn hình (hoặc đang phát) với tiếng bật → báo nhạc nền web nhường chỗ ngay; cuộn qua / tắt tiếng → nhạc nền bật lại
  useEffect(() => {
    const loud = (playing || inViewState) && !muted;
    window.dispatchEvent(new CustomEvent(VIDEO_SOUND_EVENT, { detail: { id: clip.id, loud } }));
  }, [playing, inViewState, muted, clip.id]);
  useEffect(() => () => void window.dispatchEvent(new CustomEvent(VIDEO_SOUND_EVENT, { detail: { id: clip.id, loud: false } })), [clip.id]);

  const toggleSound = () => {
    setMounted(true);
    const next = !muted;
    userMuted.current = next; // khách tự tắt → không tự bật lại; khách tự bật → cho tự bật lại lần sau
    if (!next) autoBlocked.current = false; // khách bấm = được phép phát tiếng
    window.clearInterval(volTimer.current);
    window.clearTimeout(checkTimer.current);
    pendingSound.current = false;
    vol.current = 100;
    send("setVolume", [100]);
    mutedRef.current = next;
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
        className="absolute left-2.5 top-2.5 grid size-11 place-items-center rounded-full bg-brown-deep/80 text-cream shadow-[0_10px_24px_-10px_rgb(0_0_0/0.6)] transition-[background-color,transform] duration-200 hover:bg-brown-deep/85 active:scale-95 md:left-4 md:top-4 md:size-12 md:bg-brown-deep/70 md:backdrop-blur-[2px]"
      >
        {muted ? <IconSoundOff /> : <IconSoundOn />}
      </button>

      <a
        href={`https://youtu.be/${clip.youtubeId}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Xem ${clip.title} trên YouTube (mở tab mới)`}
        title="Xem trên YouTube"
        className="absolute right-2.5 top-2.5 grid size-11 place-items-center rounded-full bg-brown-deep/80 text-cream shadow-[0_10px_24px_-10px_rgb(0_0_0/0.6)] transition-[background-color,transform] duration-200 hover:bg-brown-deep/85 active:scale-95 md:right-4 md:top-4 md:size-12 md:bg-brown-deep/70 md:backdrop-blur-[2px]"
      >
        <IconExternal />
      </a>

      {muted && !playing && (
        <span aria-hidden className="tabular pointer-events-none absolute bottom-3 right-3 rounded-full bg-brown-deep/70 px-3 py-1 text-[14px] font-semibold text-cream">
          {clip.duration}
        </span>
      )}

      {/* thanh tiến trình mảnh */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-cream/15">
        <span
          className="block h-full origin-left bg-yellow transition-transform duration-500 ease-linear"
          style={{ transform: `scaleX(${progress})` }}
        />
      </span>
    </div>
  );
}
