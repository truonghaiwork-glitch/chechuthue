"use client";
// Đặt Chè (CTA) — Bé Chút ôm hai chén chè, nhảy lên khi cuộn tới.
import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SiteContent } from "@/data/content";
import { SITE } from "@/data/content";
import { cart, cartCount, useCart } from "@/components/cart/store";
import { scrollToId } from "@/components/providers/SmoothScroll";
import { IconBag, IconPhone } from "@/components/ui/Icons";
import RichText from "@/components/ui/RichText";

gsap.registerPlugin(ScrollTrigger);

export default function OrderCta({ content }: { content: SiteContent["cta"] }) {
  const root = useRef<HTMLElement>(null);
  const state = useCart();
  const count = cartCount(state);

  useEffect(() => {
    const mm = gsap.matchMedia(root.current ?? undefined); // scope selector trong phần này
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tw = gsap.from("[data-cta-mascot]", {
        yPercent: 35,
        rotate: -6,
        scale: 0.9,
        duration: 1.1,
        ease: "elastic.out(1, 0.6)",
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });
      return () => tw.scrollTrigger?.kill();
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="dat-che" ref={root} aria-labelledby="cta-title" className="on-dark relative overflow-hidden bg-red-deep text-cream">
      <div className="relative mx-auto grid max-w-[1320px] items-end gap-6 px-4 pt-20 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:px-8 md:pt-24">
        <div className="pb-10 md:pb-24">
          <h2 id="cta-title" className="whitespace-pre-line font-display text-[clamp(2.6rem,6.4vw,5.2rem)] font-extrabold leading-[0.95] text-yellow">
            {content.title}
          </h2>
          <p className="mt-4 max-w-[42ch] text-pretty text-[17px] leading-relaxed text-cream md:text-lg"><RichText text={content.body} /></p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn btn-cream !min-h-14 !px-7 !text-lg"
              onClick={() => (count > 0 ? cart.open() : scrollToId("menu"))}
            >
              <IconBag /> {count > 0 ? `Đặt chè ngay (${count} món)` : "Chọn món đặt ngay"}
            </button>
            <a href={`tel:${SITE.hotlineRaw}`} className="btn btn-ghost !text-cream">
              <IconPhone size={18} /> {SITE.hotline}
            </a>
            {SITE.grab && (
              <a href={SITE.grab} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !text-cream">
                Grab
              </a>
            )}
            {SITE.shopeefood && (
              <a href={SITE.shopeefood} target="_blank" rel="noopener noreferrer" className="btn btn-ghost !text-cream">
                ShopeeFood
              </a>
            )}
          </div>
        </div>
        <div data-cta-mascot className="relative mx-auto w-full max-w-[640px]">
          <Image
            src="/images/mascot/cta-dat-che.webp"
            alt="Bé Chút ôm hai chén chè, rủ bạn đặt chè"
            width={960}
            height={761}
            sizes="(max-width: 767px) 92vw, 640px"
            className="mascot-shadow h-auto w-full"
          />
        </div>
      </div>
    </section>
  );
}
