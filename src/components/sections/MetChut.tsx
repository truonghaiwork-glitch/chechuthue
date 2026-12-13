"use client";
// Mẹt Chút — mẹt lớn 14 món. Mẹt xoay chậm theo cuộn; rê/chạm vào tên món → chén tương ứng hiện lên phóng to.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { MenuData } from "@/data/menu";
import type { SiteContent } from "@/data/content";
import { vnd } from "@/lib/format";
import { cart } from "@/components/cart/store";
import { IconPlus } from "@/components/ui/Icons";

gsap.registerPlugin(ScrollTrigger);

export default function MetChut({ met, content }: { met: MenuData["met"]; content: SiteContent["met"] }) {
  const root = useRef<HTMLElement>(null);
  const [focus, setFocus] = useState(0);
  const saving = met.originalPrice - met.price;
  const item = met.items[focus];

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

  const add = () => cart.addSet(met.id, met.name, met.image, met.price);

  return (
    <section id="met-chut" ref={root} aria-labelledby="met-title" className="on-dark relative overflow-hidden bg-red-deep py-20 md:py-28">
      <div aria-hidden className="pattern-layer edges white opacity-[0.09]">
        <i />
      </div>
      <div className="relative mx-auto grid max-w-[1320px] items-center gap-12 px-4 md:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
        <div className="relative mx-auto aspect-square w-full max-w-[620px]">
          <div data-met-tray className="absolute inset-0 will-change-transform">
            <Image src={met.image} alt="Mẹt Chút: mẹt tre với 14 chén chè Huế đủ màu" fill sizes="(max-width: 1023px) 92vw, 620px" className="object-contain drop-shadow-[0_40px_50px_rgb(43_20_11/0.3)]" />
          </div>
          {/* chén đang chọn, phóng to ở góc */}
          <div className="absolute -bottom-2 -right-1 w-[38%] md:-right-6" aria-live="polite">
            <div key={focus} className="relative aspect-square animate-[hero-rise_0.6s_var(--ease-out)_both] rounded-full bg-cream p-2 shadow-[0_18px_40px_-16px_rgb(43_20_11/0.5)]">
              <div className="relative size-full">
                <Image src={item.topshot} alt={`Chén ${item.name} nhìn từ trên xuống`} fill sizes="240px" className="object-contain" />
              </div>
            </div>
            <p className="mt-2 text-center font-sans text-lg font-bold text-cream">{item.name}</p>
          </div>
        </div>

        <div>
          <h2 id="met-title" className="title-gilroy text-[clamp(2.6rem,6.4vw,5.2rem)] text-cream">
            {content.title}
          </h2>
          <p className="text-justify-body mt-4 max-w-[56ch] text-[17px] leading-relaxed text-cream md:text-lg">{content.body}</p>

          <div className="mt-7 flex flex-wrap items-end gap-x-5 gap-y-2">
            <p className="tabular font-sans text-[clamp(2.6rem,5vw,3.6rem)] font-bold leading-none tracking-[-0.02em] text-yellow">{vnd(met.price)}</p>
            <p className="tabular pb-1 text-lg text-cream line-through decoration-yellow decoration-2">{vnd(met.originalPrice)}</p>
            <p className="tabular mb-1 rounded-full bg-brown px-3 py-1 text-[15px] font-bold text-yellow">Tiết kiệm {vnd(saving)}</p>
          </div>

          <button type="button" onClick={add} className="btn btn-cream mt-6">
            <IconPlus size={18} /> Thêm Mẹt Chút vào giỏ
          </button>

          <ul className="mt-10 grid grid-cols-2 gap-x-4 md:gap-x-6" aria-label="14 món trong Mẹt Chút">
            {met.items.map((it, i) => (
              <li key={it.name}>
                <button
                  type="button"
                  onMouseEnter={() => setFocus(i)}
                  onFocus={() => setFocus(i)}
                  onClick={() => setFocus(i)}
                  aria-pressed={focus === i}
                  className={`flex min-h-11 w-full items-center gap-2 border-b border-cream/20 text-left text-[15px] font-bold leading-tight transition-colors md:text-[16px] text-cream underline-offset-4 ${focus === i ? "underline decoration-yellow decoration-2" : "hover:underline hover:decoration-cream/50"}`}
                >
                  <span className={`size-2 shrink-0 rounded-full transition-colors ${focus === i ? "bg-yellow" : "bg-cream/35"}`} aria-hidden />
                  {it.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
