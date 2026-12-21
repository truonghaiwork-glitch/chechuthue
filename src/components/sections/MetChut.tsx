"use client";
// Mẹt Chút — mẹt lớn 14 món. Mẹt xoay chậm theo cuộn; khách cầm chuột (hoặc vuốt) kéo vòng để tự xoay mẹt,
// thả tay thì mẹt còn quay theo đà rồi chậm dần. Phím ← → cũng xoay được.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent as RPointerEvent, KeyboardEvent as RKeyboardEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { MenuData } from "@/data/menu";
import type { SiteContent } from "@/data/content";
import { vnd } from "@/lib/format";
import { cart } from "@/components/cart/store";
import { IconCheck, IconPlus } from "@/components/ui/Icons";
import RichText from "@/components/ui/RichText";

gsap.registerPlugin(ScrollTrigger);

export default function MetChut({ met, content }: { met: MenuData["met"]; content: SiteContent["met"] }) {
  const root = useRef<HTMLElement>(null);
  const spin = useRef<HTMLDivElement>(null);
  const [touched, setTouched] = useState(false); // đã xoay lần nào chưa → ẩn gợi ý
  const [grabbing, setGrabbing] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const addTimer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(addTimer.current), []);
  const saving = met.originalPrice - met.price;

  // Trạng thái xoay bằng tay: góc hiện tại, vận tốc (độ/khung), góc con trỏ lần trước
  const st = useRef({ angle: 0, vel: 0, last: 0, dragging: false, raf: 0, lastT: 0 });

  const apply = () => {
    if (spin.current) spin.current.style.transform = `rotate(${st.current.angle}deg)`;
  };
  // góc của con trỏ so với tâm mẹt
  const pointerAngle = (e: { clientX: number; clientY: number }) => {
    const r = spin.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  };
  // quay theo đà sau khi thả tay, ma sát giảm dần tới khi dừng
  const coast = () => {
    const s = st.current;
    cancelAnimationFrame(s.raf);
    const step = () => {
      s.vel *= 0.94;
      s.angle += s.vel;
      apply();
      if (Math.abs(s.vel) > 0.05) s.raf = requestAnimationFrame(step);
      else spin.current?.style.removeProperty("will-change");
    };
    s.raf = requestAnimationFrame(step);
  };

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const s = st.current;
    cancelAnimationFrame(s.raf);
    s.dragging = true;
    s.vel = 0;
    s.last = pointerAngle(e);
    s.lastT = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
    spin.current?.style.setProperty("will-change", "transform");
    setGrabbing(true);
    setTouched(true);
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    const s = st.current;
    if (!s.dragging) return;
    const a = pointerAngle(e);
    let d = a - s.last;
    if (d > 180) d -= 360; // qua mốc ±180°
    if (d < -180) d += 360;
    const now = performance.now();
    const dt = Math.max(1, now - s.lastT);
    s.angle += d;
    s.vel = (d / dt) * 16.7 * 0.6 + s.vel * 0.4; // vận tốc làm mượt, quy về độ/khung 60fps
    s.last = a;
    s.lastT = now;
    apply();
  };
  const onUp = () => {
    const s = st.current;
    if (!s.dragging) return;
    s.dragging = false;
    setGrabbing(false);
    if (performance.now() - s.lastT > 80) s.vel = 0; // giữ yên rồi mới thả → không quay theo đà
    s.vel = Math.max(-20, Math.min(20, s.vel));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) s.vel = 0;
    coast();
  };
  const onKey = (e: RKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    cancelAnimationFrame(st.current.raf);
    st.current.angle += e.key === "ArrowRight" ? 15 : -15;
    apply();
    setTouched(true);
  };

  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);

  useEffect(() => {
    const mm = gsap.matchMedia(root.current ?? undefined); // scope selector trong phần này
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tw = gsap.fromTo(
        "[data-met-tray]",
        { rotate: -35, scale: 0.86 },
        { rotate: 25, scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
      );
      return () => tw.scrollTrigger?.kill();
    });
    return () => mm.revert();
  }, []);

  const add = () => {
    cart.addSet(met.id, met.name, met.image, met.price);
    setJustAdded(true);
    window.clearTimeout(addTimer.current);
    addTimer.current = window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <section id="met-chut" ref={root} aria-labelledby="met-title" className="on-dark relative overflow-hidden bg-red-deep py-20 md:py-28">
      <div aria-hidden className="pattern-layer edges white opacity-[0.09]">
        <i />
      </div>
      <div className="relative mx-auto grid max-w-[1320px] items-center gap-12 px-4 md:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
        <div className="relative mx-auto w-full max-w-[620px]">
          {/* Lớp ngoài xoay theo cuộn (GSAP), lớp trong xoay khi khách kéo → hai chuyển động cộng dồn */}
          <div data-met-tray className="relative aspect-square will-change-transform">
            <div
              ref={spin}
              role="img"
              tabIndex={0}
              aria-label="Mẹt Chút: mẹt tre với 14 chén chè Huế đủ màu. Kéo vòng hoặc dùng phím mũi tên trái phải để xoay mẹt."
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onKeyDown={onKey}
              className={`absolute inset-0 touch-pan-y select-none rounded-[28px] outline-offset-4 ${grabbing ? "cursor-grabbing" : "cursor-grab"}`}
            >
              <Image src={met.image} alt="" fill draggable={false} sizes="(max-width: 1023px) 92vw, 620px" className="pointer-events-none object-contain md:drop-shadow-[0_40px_50px_rgb(43_20_11/0.3)]" />
            </div>
          </div>
          {/* gợi ý thao tác, ẩn sau lần xoay đầu tiên */}
          <p
            aria-hidden
            className={`pointer-events-none mx-auto mt-4 flex w-max items-center gap-2 rounded-full bg-brown-deep/70 px-4 py-2 font-label text-[15px] font-bold text-cream transition-opacity duration-500 ${touched ? "opacity-0" : "opacity-100"}`}
          >
            <svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 12a8 8 0 1 1-2.34-5.66" />
              <path d="M20 4v4.5h-4.5" />
            </svg>
            Cầm kéo để xoay mẹt
          </p>
          {/* 14 món trong mẹt — cho trình đọc màn hình và công cụ tìm kiếm */}
          <ul className="sr-only" aria-label="14 món trong Mẹt Chút">
            {met.items.map((it) => (
              <li key={it.name}>{it.name}</li>
            ))}
          </ul>
        </div>

        <div>
          <h2 id="met-title" className="title-gilroy text-[clamp(2.6rem,6.4vw,5.2rem)] text-cream">
            {content.title}
          </h2>
          <p className="text-justify-body mt-4 max-w-[56ch] text-[17px] leading-relaxed text-cream md:text-lg"><RichText text={content.body} /></p>

          <div className="mt-7 flex flex-wrap items-end gap-x-5 gap-y-2">
            <p className="tabular font-sans text-[clamp(2.6rem,5vw,3.6rem)] font-bold leading-none tracking-[-0.02em] text-yellow">{vnd(met.price)}</p>
            <p className="pb-1 text-lg text-cream">
              Mua lẻ <span className="tabular line-through decoration-yellow decoration-2">{vnd(met.originalPrice)}</span>
            </p>
            <p className="tabular mb-1 rounded-full bg-brown px-3 py-1 text-[15px] font-bold text-yellow">Tiết kiệm {vnd(saving)}</p>
          </div>

          <button
            type="button"
            onClick={add}
            className={`btn mt-6 transition-colors ${justAdded ? "border-2 border-brown bg-green text-cream shadow-sticker" : "btn-cream"}`}
          >
            {justAdded ? (
              <>
                <IconCheck size={20} /> Đã thêm Mẹt Chút
              </>
            ) : (
              <>
                <IconPlus size={20} /> Thêm Mẹt Chút vào giỏ
              </>
            )}
          </button>

        </div>
      </div>
    </section>
  );
}
