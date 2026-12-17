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

// Không gian quán (ảnh 5K 17/12 → public/images/khong-gian, rộng 2400). pos = điểm giữ lại khi cắt khung; cls = ô trong lưới 12 cột (desktop)
const SPACE = [
  { src: "mat-tien", alt: "Mặt tiền quán Chè Chút ở góc phố, dù đỏ và biển hiệu trước cửa", pos: "50% 62%", cls: "md:col-span-8 md:row-span-2" },
  { src: "noi-that", alt: "Bên trong quán: tường gạch treo poster bốn dòng Chút, đèn nón lá, bàn ghế gỗ mây", pos: "50% 45%", cls: "md:col-span-4" },
  { src: "quay-order", alt: "Quầy chè với logo Chè Chút trên tường và hoạ tiết sóng đỏ", pos: "64% 42%", cls: "md:col-span-4" },
  { src: "tuong-poster", alt: "Bốn poster Chút Huế, Chút Bùi, Chút Mát, Chút Thanh treo trên tường gạch", pos: "50% 22%", cls: "md:col-span-6" },
  { src: "chen-va-ly", alt: "Chén chè và ly giấy in logo Chè Chút trên bàn gỗ", pos: "44% 62%", cls: "md:col-span-3" },
  { src: "met-che", alt: "Mẹt tre bốn chén chè nhìn từ trên xuống", pos: "71% 56%", cls: "md:col-span-3" },
];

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
    // lưới không gian quán: hiện dần từng ô khi lưới vào màn hình.
    // Dùng IntersectionObserver (không dùng vị trí ScrollTrigger tính sẵn — các phần pin phía trên làm lệch mốc).
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const grid = root.current?.querySelector<HTMLElement>("[data-kg-grid]");
      if (!grid) return;
      const tiles = grid.querySelectorAll<HTMLElement>("[data-kg]");
      gsap.set(tiles, { y: 36, opacity: 0 });
      const io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io.disconnect();
          gsap.to(tiles, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity" });
        },
        { rootMargin: "0px 0px -12% 0px" },
      );
      io.observe(grid);
      return () => {
        io.disconnect();
        gsap.set(tiles, { clearProps: "transform,opacity" });
      };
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
              Mở cửa 8:00 – 20:00 mỗi ngày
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

      {/* Không gian quán: lưới bento (desktop) / vuốt ngang (mobile) */}
      <div className="mx-auto max-w-[1320px] px-4 pt-16 md:px-8 md:pb-28 md:pt-20">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 md:mb-9">
          <h3 className="title-gilroy text-[clamp(1.9rem,3.6vw,3rem)] text-brown">Không gian nhà Chút</h3>
          <p className="max-w-[440px] text-balance text-[17px] leading-relaxed text-brown-soft">
            Góc phố An Cựu, tường gạch, đèn nón lá và bốn dòng Chút trên tường. Ghé Chút là thấy Huế liền.
          </p>
        </div>

        <ul
          data-kg-grid
          className="hidden gap-4 md:grid md:grid-cols-12 md:grid-rows-[repeat(2,clamp(190px,18vw,262px))_clamp(220px,21vw,300px)]"
        >
          {SPACE.map((s, i) => (
            <li key={s.src} data-kg className={`group relative overflow-hidden rounded-[20px] ${s.cls}`}>
              <Image
                src={`/images/khong-gian/kg-${s.src}.webp`}
                alt={s.alt}
                fill
                sizes={i === 0 ? "(max-width: 1320px) 64vw, 840px" : "(max-width: 1320px) 34vw, 440px"}
                style={{ objectPosition: s.pos }}
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
              />
            </li>
          ))}
        </ul>

        <ul
          tabIndex={0}
          aria-label="Ảnh không gian quán, vuốt ngang để xem thêm"
          className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:hidden"
        >
          {SPACE.map((s) => (
            <li key={s.src} className="relative aspect-[4/3] w-[84vw] shrink-0 snap-center overflow-hidden rounded-[16px]">
              <Image src={`/images/khong-gian/kg-${s.src}.webp`} alt={s.alt} fill sizes="84vw" style={{ objectPosition: s.pos }} className="object-cover" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
