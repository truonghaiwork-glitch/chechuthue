"use client";
// Vòng chén chè xoáy quanh Bé Chút theo quỹ đạo elip 3D.
// Cơ chế (lấy ý tưởng "ring lookbook"): spring giảm chấn tới hạn (STIFF 95, DAMP 2√95, 3 substep),
// depth = (1 + cos a) / 2, scale 0.5→1 theo depth (+14% cho chén đang ở trước), blur + z-index theo depth,
// kéo/fling, autoplay 5s (dừng khi người dùng tương tác), dải glint khi đổi chén, con trỏ theo chuột "Kéo"/"Xem".
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Product } from "@/data/menu";
import { sound } from "@/lib/sound";
import { IconArrow, IconDrag } from "@/components/ui/Icons";

gsap.registerPlugin(ScrollTrigger);

const STIFF = 95;
const DAMP = 2 * Math.sqrt(STIFF);
const SUBSTEPS = 3;
const TAU = Math.PI * 2;
const AUTOPLAY_MS = 5000;

type Props = { bowls: Product[]; mascot: React.ReactNode };

export default function BowlRing({ bowls, mascot }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cursorRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [glintKey, setGlintKey] = useState(0);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [count, setCount] = useState(bowls.length);

  // trạng thái vật lý (không qua React để tránh re-render mỗi frame)
  const sim = useRef({
    pos: 0, // vị trí liên tục, tính theo "số chén"
    vel: 0,
    target: 0,
    dragging: false,
    dragStartX: 0,
    dragStartPos: 0,
    lastX: 0,
    lastT: 0,
    flingVel: 0,
    moved: 0,
    interacted: false,
    scrollSteps: 0,
    reduced: false,
    mobile: false,
    running: false,
    activeIdx: 0,
    pointerId: -1,
    hoverLock: 0,
  });

  const n = count;
  const list = bowls.slice(0, n);

  // Mobile: giảm số chén + tắt blur nặng
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      sim.current.mobile = mq.matches;
      sim.current.reduced = rm.matches;
      setCount(Math.min(mq.matches ? 8 : 14, bowls.length));
    };
    apply();
    mq.addEventListener("change", apply);
    rm.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      rm.removeEventListener("change", apply);
    };
  }, [bowls.length]);

  const goTo = useCallback((idx: number, user = true) => {
    const s = sim.current;
    if (user) s.interacted = true;
    // chọn đường ngắn nhất tới idx
    const cur = Math.round(s.target);
    const curMod = ((cur % n) + n) % n;
    let d = idx - curMod;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    s.target = cur + d;
    if (s.reduced) {
      s.pos = s.target;
      s.vel = 0;
    }
  }, [n]);

  // Vòng lặp render
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const s = sim.current;
    let raf = 0;
    let last = performance.now();
    let visible = true;

    const layout = () => {
      const w = stage.clientWidth;
      const rx = Math.min(w * (s.mobile ? 0.4 : 0.25), 400);
      // vòng nghiêng ~25° về phía người xem, tâm vòng đặt ngang lòng bàn tay Bé Chút
      const ry = rx * Math.sin((25 * Math.PI) / 180);
      const base = s.mobile ? Math.min(w * 0.3, 150) : Math.min(w * 0.115, 172);
      const step = TAU / n;
      let best = 0;
      let bestDepth = -1;
      for (let i = 0; i < n; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const a = (i - s.pos) * step;
        const depth = (1 + Math.cos(a)) / 2;
        if (depth > bestDepth) {
          bestDepth = depth;
          best = i;
        }
        // chén gần vị trí trước nhất được +14%
        const frontness = Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) / (step * 0.6));
        const scale = (0.5 + 0.5 * depth) * (1 + 0.14 * frontness);
        const x = Math.sin(a) * rx;
        // nâng tâm vòng lên 0.6·ry để chén phía trước không chui xuống dưới thanh dock
        const y = Math.cos(a) * ry - ry * 0.6;
        const blur = s.mobile ? (1 - depth) * 1.2 : (1 - depth) * 5;
        el.style.transform = `translate3d(${x - base / 2}px, ${y - base / 2}px, 0) scale(${scale})`;
        el.style.width = `${base}px`;
        el.style.height = `${base}px`;
        el.style.zIndex = String(depth > 0.5 ? 40 + Math.round(depth * 50) : Math.round(depth * 20));
        el.style.opacity = String(0.45 + 0.55 * depth);
        el.style.filter = blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : "none";
      }
      if (best !== s.activeIdx) {
        if (s.interacted) sound.play("drag");
        s.activeIdx = best;
        setActive(best);
        setGlintKey((k) => k + 1);
      }
    };

    const step = (dt: number) => {
      if (!s.dragging) {
        const h = dt / SUBSTEPS;
        for (let k = 0; k < SUBSTEPS; k++) {
          const acc = STIFF * (s.target - s.pos) - DAMP * s.vel;
          s.vel += acc * h;
          s.pos += s.vel * h;
        }
      }
    };

    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      step(dt);
      layout();
      const settled = !s.dragging && Math.abs(s.target - s.pos) < 0.0005 && Math.abs(s.vel) < 0.0005;
      if (visible && !document.hidden && !settled) raf = requestAnimationFrame(frame);
      else s.running = false;
    };

    const kick = () => {
      if (s.running || !visible || document.hidden) return;
      s.running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    (stage as HTMLDivElement & { __kick?: () => void }).__kick = kick;

    layout();
    kick();

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick();
    });
    io.observe(stage);
    const onVis = () => !document.hidden && kick();
    document.addEventListener("visibilitychange", onVis);
    const ro = new ResizeObserver(() => layout());
    ro.observe(stage);

    // Xoáy theo cuộn (kiểu agrumeafarm): cuộn khỏi Hero → vòng quay thêm và nâng lên
    let st: ScrollTrigger | undefined;
    if (!s.reduced) {
      st = ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: "bottom top",
        scrub: true,
        // quay theo từng nấc nguyên (không cộng góc lẻ) để chén phía trước luôn dừng đúng giữa, thẳng mũi tên dock
        onUpdate: (self) => {
          const k = Math.round(self.progress * n * 0.45);
          if (k === s.scrollSteps) return;
          s.target += k - s.scrollSteps;
          s.scrollSteps = k;
          kick();
        },
      });
    }

    // Autoplay 5s, dừng hẳn khi người dùng đã tương tác
    const timer = window.setInterval(() => {
      if (s.interacted || s.reduced || !visible || document.hidden) return;
      s.target = Math.round(s.target) + 1;
      kick();
    }, AUTOPLAY_MS);

    return () => {
      cancelAnimationFrame(raf);
      s.running = false;
      io.disconnect();
      ro.disconnect();
      st?.kill();
      document.removeEventListener("visibilitychange", onVis);
      clearInterval(timer);
    };
  }, [n]);

  const kick = () => (stageRef.current as (HTMLDivElement & { __kick?: () => void }) | null)?.__kick?.();

  // Kéo / fling
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const s = sim.current;
    s.dragging = true;
    s.interacted = true;
    s.dragStartX = e.clientX;
    s.dragStartPos = s.pos;
    s.lastX = e.clientX;
    s.lastT = performance.now();
    s.flingVel = 0;
    s.moved = 0;
    s.vel = 0;
    s.pointerId = e.pointerId;
    kick();
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = sim.current;
    const c = cursorRef.current;
    if (c && e.pointerType === "mouse") {
      const r = stageRef.current!.getBoundingClientRect();
      c.style.transform = `translate3d(${e.clientX - r.left}px, ${e.clientY - r.top}px, 0) translate(-50%, -50%)`;
    }
    if (!s.dragging) return;
    const w = stageRef.current?.clientWidth || 1000;
    const pxPerItem = Math.max(90, w / n);
    s.pos = s.dragStartPos - (e.clientX - s.dragStartX) / pxPerItem;
    const now = performance.now();
    const dt = Math.max(1, now - s.lastT);
    s.flingVel = (-(e.clientX - s.lastX) / pxPerItem / dt) * 1000;
    s.moved += Math.abs(e.clientX - s.lastX);
    // chỉ bắt con trỏ khi thật sự kéo, để click vào chén vẫn hoạt động
    if (s.moved > 6 && stageRef.current && !stageRef.current.hasPointerCapture(e.pointerId)) stageRef.current.setPointerCapture(e.pointerId);
    s.lastX = e.clientX;
    s.lastT = now;
    s.target = s.pos;
  };
  const onPointerUp = () => {
    const s = sim.current;
    if (!s.dragging) return;
    s.dragging = false;
    // fling: chiếu quán tính rồi bắt dính vào chén gần nhất
    const projected = s.pos + s.flingVel * 0.25;
    s.target = Math.round(projected);
    s.vel = s.flingVel;
    kick();
  };

  const onBowlEnter = (i: number) => {
    setHoverIdx(i);
    // rê chuột vào chén nào → chén đó xoay ra phía trước
    const now = performance.now();
    if (!sim.current.dragging && i !== sim.current.activeIdx && now > sim.current.hoverLock) {
      sim.current.hoverLock = now + 650;
      goTo(i);
      kick();
    }
  };

  const activeBowl = list[active] ?? list[0];

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      goTo((active + 1) % n);
      kick();
      e.preventDefault();
    } else if (e.key === "ArrowLeft") {
      goTo((active - 1 + n) % n);
      kick();
      e.preventDefault();
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col">
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="vòng chén chè"
        aria-label="Vòng chén chè — kéo, rê chuột hoặc dùng phím mũi tên để đổi chén"
        tabIndex={0}
        onKeyDown={onKey}
        onFocus={() => {
          sim.current.interacted = true;
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => setHoverIdx(null)}
        className="group/ring relative flex-1 cursor-none touch-pan-y select-none [@media(hover:none)]:cursor-auto"
      >
        {/* Bé Chút ở giữa: z-index 45 → chén phía sau (depth<0.5) nằm sau, chén phía trước đè lên */}
        <div className="pointer-events-none absolute inset-0 z-[45]">{mascot}</div>

        <div className="absolute left-1/2 top-[73%] md:top-[71%]">
          {list.map((b, i) => (
            <button
              key={b.id}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              type="button"
              tabIndex={-1}
              aria-label={`${b.name} — đưa ra trước`}
              onPointerEnter={(e) => e.pointerType === "mouse" && onBowlEnter(i)}
              onPointerLeave={() => setHoverIdx(null)}
              onClick={() => {
                if (sim.current.moved > 6) return;
                // Hero chỉ để giới thiệu tên món: bấm chén phía sau thì đưa ra trước, không thêm vào giỏ
                if (i !== active) {
                  goTo(i);
                  kick();
                }
              }}
              className="absolute left-0 top-0 origin-center cursor-none will-change-transform [@media(hover:none)]:cursor-pointer"
            >
              <Image
                src={b.image!}
                alt=""
                fill
                sizes="(max-width: 767px) 40vw, 260px"
                draggable={false}
                className="object-contain drop-shadow-[0_18px_18px_rgb(43_20_11/0.28)]"
              />
              {i === active && (
                <span
                  key={glintKey}
                  aria-hidden
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                  style={{
                    WebkitMaskImage: `url(${b.image})`,
                    maskImage: `url(${b.image})`,
                    WebkitMaskSize: "contain",
                    maskSize: "contain",
                    WebkitMaskRepeat: "no-repeat",
                    maskRepeat: "no-repeat",
                    WebkitMaskPosition: "center",
                    maskPosition: "center",
                  }}
                >
                  <span className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent [animation:glint_0.9s_var(--ease-out)_both]" />
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Con trỏ theo chuột: vùng trống = mũi tên hai chiều (kéo để xoay); trên chén = mắt "Xem" (đưa chén ra trước) */}
        <div
          ref={cursorRef}
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-[95] hidden opacity-0 transition-opacity duration-300 group-hover/ring:opacity-100 [@media(hover:hover)]:block"
        >

          <span
            className={`grid place-items-center rounded-full bg-red-deep text-cream shadow-[0_10px_24px_-10px_rgb(168_57_31/0.7)] transition-[width,height] duration-300 ${hoverIdx !== null ? "size-14" : "size-16"}`}
          >
            {hoverIdx !== null ? <span className="font-label text-[15px] font-extrabold">Xem</span> : <IconDrag size={30} />}
          </span>
        </div>
      </div>

      {/* Dock: chỉ hiện tên chén đang ở trước (Hero để khách biết tên món, đặt món ở phần Menu) */}
      <div className="relative z-[90] mx-auto mb-5 flex w-[min(100%-2rem,460px)] items-center gap-3 min-h-[64px] rounded-full bg-brown py-2 pl-7 pr-2 max-sm:pr-7 text-cream shadow-[0_16px_40px_-18px_rgb(43_20_11/0.8)] md:mb-8">
        {/* chóp nhọn + mũi tên chỉ lên chén đang ở phía trước: tên trong dock là tên của chén đó */}
        <span aria-hidden className="absolute -top-[18px] left-1/2 grid size-9 -translate-x-1/2 place-items-center rounded-full bg-yellow text-brown ring-[3px] ring-brown">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" className="dock-up">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </span>
        <div className="min-w-0 flex-1" aria-live="polite">
          <p
            className="dock-name whitespace-nowrap font-display font-extrabold leading-tight max-sm:text-center"
            style={{ "--len": activeBowl?.name.length ?? 10 } as React.CSSProperties}
          >
            {activeBowl?.name}
          </p>
        </div>
        <div className="hidden items-center gap-1 sm:flex">
          <button
            type="button"
            aria-label="Chén trước"
            onClick={() => {
              goTo((active - 1 + n) % n);
              kick();
            }}
            className="grid size-11 place-items-center rounded-full text-cream/90 hover:bg-cream/10"
          >
            <IconArrow size={18} className="rotate-180" />
          </button>
          <button
            type="button"
            aria-label="Chén tiếp theo"
            onClick={() => {
              goTo((active + 1) % n);
              kick();
            }}
            className="grid size-11 place-items-center rounded-full text-cream/90 hover:bg-cream/10"
          >
            <IconArrow size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
