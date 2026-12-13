"use client";
// Ngồi Chút — ảnh quán. Desktop: ba cột ảnh trôi lệch tốc độ theo cuộn (parallax). Mobile: dải vuốt ngang.
import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SiteContent } from "@/data/content";
import { SITE } from "@/data/content";
import { IconPhone } from "@/components/ui/Icons";

gsap.registerPlugin(ScrollTrigger);

const ALBUM = Array.from({ length: 17 }, (_, i) => `/images/album/album-${String(i + 1).padStart(2, "0")}.webp`);
const COLS = [
  [ALBUM[0], ALBUM[5], ALBUM[12], ALBUM[3]],
  [ALBUM[1], ALBUM[13], ALBUM[7], ALBUM[16]],
  [ALBUM[11], ALBUM[4], ALBUM[15], ALBUM[9]],
];
const ALTS = "Khách ngồi thưởng thức chè tại quán Chè Chút";

export default function NgoiChut({ content }: { content: SiteContent["ngoiChut"] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        [-14, 10, -22].forEach((amt, i) => {
          gsap.fromTo(
            `[data-col="${i}"]`,
            { yPercent: -amt / 2 },
            { yPercent: amt, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });
      }, root);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="ngoi-chut" ref={root} aria-labelledby="ngoi-title" className="relative overflow-hidden bg-paper py-20 text-brown md:py-0">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:px-8">
        <div className="md:py-28">
          <h2 id="ngoi-title" className="title-gilroy text-[clamp(2.6rem,6.4vw,5.2rem)] text-red">
            {content.title}
          </h2>
          {/* Khung viền (chỉ stroke) giống phần Chuyện nhà Chút */}
          <div className="mt-6 max-w-[560px] rounded-[24px] border-2 border-brown p-5 bg-cream shadow-[6px_6px_0_var(--chut-brown)] md:p-8">
          <p className="text-balance text-[17px] leading-relaxed text-brown md:text-lg">{content.body}</p>
          <ul className="mt-6 space-y-3 text-balance text-[17px]">
            <li className="flex gap-3">
              <span className="mt-2 size-2 shrink-0 rounded-full bg-red" aria-hidden />
              Mở cửa 8:00 – 22:00 mỗi ngày
            </li>
            <li className="flex gap-3">
              <span className="mt-2 size-2 shrink-0 rounded-full bg-red" aria-hidden />
              Gọi một mẹt, cả hội ngồi Chút cũng vừa
            </li>
            <li className="flex gap-3">
              <span className="mt-2 size-2 shrink-0 rounded-full bg-red" aria-hidden />
              Chọn “Ngồi Chút” khi đặt món để mình chuẩn bị bàn trước
            </li>
          </ul>
          </div>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href={SITE.zalo} target="_blank" rel="noopener noreferrer" className="btn btn-red !min-h-14 !px-7 !text-lg">
              Đặt bàn qua Zalo
            </a>
            <a href={"tel:" + SITE.hotlineRaw} className="btn btn-ghost">
              <IconPhone size={18} /> {SITE.hotline}
            </a>
          </div>
        </div>

        {/* Desktop: ba cột parallax */}
        <div className="hidden h-[min(110vh,1000px)] grid-cols-3 gap-4 overflow-hidden md:grid">
          {COLS.map((col, ci) => (
            <div key={ci} data-col={ci} className={`flex flex-col gap-4 ${ci === 1 ? "pt-24" : ""}`}>
              {col.map((src) => (
                <div key={src} className="relative aspect-[2/3] overflow-hidden rounded-[16px]">
                  <Image src={src} alt={ALTS} fill sizes="(max-width: 1320px) 20vw, 260px" className="object-cover" />
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Mobile: vuốt ngang */}
        <div tabIndex={0} role="region" aria-label="Album ảnh quán, vuốt ngang để xem thêm" className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:hidden">
          {ALBUM.slice(0, 9).map((src) => (
            <div key={src} className="relative aspect-[2/3] w-[62vw] shrink-0 snap-center overflow-hidden rounded-[16px]">
              <Image src={src} alt={ALTS} fill sizes="62vw" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
