"use client";
// Bộ poster 1 / Signature — nền xanh rêu lấy mẫu từ Poster chính. 5 món Signature xếp thành "thực đơn tiến vua",
// poster chính nghiêng nhẹ theo cuộn; Bé Chút "Cảm xúc khi ăn chè" ló ra ở góc.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SIGNATURE_STORY, type Product } from "@/data/menu";
import { tie } from "@/lib/typo";
import type { SiteContent } from "@/data/content";
import { vnd } from "@/lib/format";
import { cart } from "@/components/cart/store";
import { IconBowl, IconCheck, IconPlus } from "@/components/ui/Icons";
import RichText from "@/components/ui/RichText";

gsap.registerPlugin(ScrollTrigger);

export default function Signature({ items, content }: { items: Product[]; content: SiteContent["signature"] }) {
  const root = useRef<HTMLElement>(null);
  const [addedId, setAddedId] = useState<string | null>(null);
  const addTimer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(addTimer.current), []);
  const onAdd = (p: Product) => {
    cart.addProduct(p);
    setAddedId(p.id);
    window.clearTimeout(addTimer.current);
    addTimer.current = window.setTimeout(() => setAddedId((cur) => (cur === p.id ? null : cur)), 1100);
  };

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          "[data-sig-poster]",
          { rotate: -7, yPercent: 8 },
          { rotate: 2, yPercent: -6, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
        gsap.from("[data-sig-row]", {
          xPercent: 12,
          opacity: 0,
          duration: 0.9,
          ease: "expo.out",
          stagger: 0.09,
          scrollTrigger: { trigger: "[data-sig-list]", start: "top 78%" },
        });
        gsap.fromTo(
          "[data-sig-mascot]",
          { yPercent: 40, rotate: 8 },
          { yPercent: 0, rotate: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top 70%", end: "center center", scrub: true } },
        );
      }, root);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="signature" ref={root} aria-labelledby="sig-title" className="on-dark relative overflow-hidden bg-brown py-20 text-cream md:py-28">
      <div className="relative mx-auto grid max-w-[1320px] gap-12 px-4 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
        <div className="relative mx-auto w-full max-w-[460px] lg:mx-0">
          <figure data-sig-poster className="relative aspect-[1632/2501] overflow-hidden rounded-[18px] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.55)]">
            <Image src="/images/posters/sig-main-1812.webp" alt="Poster chính: Ngọt ngào vị Huế — ba chén chè trước cổng thành Huế, Set 39k" fill sizes="(max-width: 1023px) 92vw, 460px" className="object-cover" />
          </figure>
          <div data-sig-mascot className="mascot-shadow absolute -bottom-8 -right-4 w-[46%] md:-right-16">
            <Image src="/images/mascot/an-che.webp" alt="Bé Chút đang thưởng thức chè, mặt mãn nguyện" width={960} height={832} sizes="240px" className="fade-foot h-auto w-full" />
          </div>
        </div>

        <div>
          <h2 id="sig-title" className="title-gilroy text-[clamp(1.9rem,4.2vw,3.6rem)] text-yellow">
            {content.title}
          </h2>
          <p className="mt-2 font-display text-[clamp(1.25rem,2.2vw,1.7rem)] font-semibold text-cream">{content.subtitle}</p>
          <p className="text-justify-body mt-5 max-w-[46ch] whitespace-pre-line text-[17px] leading-relaxed text-cream/85"><RichText text={content.body} /></p>

          <ol data-sig-list className="mt-10 border-t border-cream/20">
            {items.map((p) => (
              <li data-sig-row key={p.id} className="grid grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-4 border-b border-cream/20 py-4 md:grid-cols-[96px_minmax(0,1fr)_auto] md:gap-6">
                <div className="relative aspect-square">
                  {p.image ? (
                    <Image src={p.image} alt={`Chén ${p.name}`} fill sizes="96px" className="object-contain drop-shadow-[0_10px_12px_rgb(0_0_0/0.35)]" />
                  ) : (
                    <div className="grid size-full place-items-center rounded-full bg-yellow text-brown">
                      <IconBowl size={32} />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="whitespace-nowrap font-sans text-[clamp(14px,4.2vw,20px)] font-bold leading-tight md:text-2xl">{p.name}</h3>
                  <p className="mt-1 text-[15px] leading-snug text-cream/80">{SIGNATURE_STORY[p.id] ? (
                      <>
                        {/* mobile cột chữ hẹp → câu ngắn; từ tablet trở lên mới kể dài */}
                        <span className="md:hidden">{p.description}</span>
                        <span className="max-md:hidden">{tie(SIGNATURE_STORY[p.id])}</span>
                      </>
                    ) : (
                      p.description
                    )}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onAdd(p)}
                  className={`btn !min-h-11 !min-w-11 shrink-0 !px-3 transition-colors md:!px-4 ${
                    addedId === p.id ? "border-2 border-brown bg-green text-cream shadow-sticker" : "btn-cream"
                  }`}
                  aria-label={`${vnd(p.priceM)}, thêm ${p.name} size M vào giỏ`}
                >
                  {addedId === p.id ? (
                    <>
                      <IconCheck size={20} />
                      <span className="hidden sm:inline">Đã thêm</span>
                    </>
                  ) : (
                    <>
                      <IconPlus size={20} />
                      <span className="tabular hidden sm:inline">{vnd(p.priceM)}</span>
                    </>
                  )}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
