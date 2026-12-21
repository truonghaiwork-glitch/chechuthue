"use client";
// Ngồi Chút — ảnh quán. Desktop: ba cột ảnh trôi lệch tốc độ theo cuộn (parallax). Mobile: dải vuốt ngang.
import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SiteContent } from "@/data/content";
import { SITE } from "@/data/content";
import { IconPhone } from "@/components/ui/Icons";
import { useAutoScroll } from "@/lib/useAutoScroll";
import RichText from "@/components/ui/RichText";

gsap.registerPlugin(ScrollTrigger);

const ALBUM = Array.from({ length: 17 }, (_, i) => `/images/album/album-${String(i + 1).padStart(2, "0")}.webp`);
const COLS = [
  [ALBUM[0], ALBUM[5], ALBUM[12], ALBUM[3]],
  [ALBUM[1], ALBUM[13], ALBUM[7], ALBUM[16]],
  [ALBUM[11], ALBUM[4], ALBUM[15], ALBUM[9]],
];
const ALTS = "Khách ngồi thưởng thức chè tại quán Chè Chút";

// Không gian quán (ảnh 5K 17/12 → public/images/khong-gian, rộng 2400, 16:9). pos = điểm giữ lại khi cắt khung;
// g = độ rộng tương đối trong hàng (desktop). Rê chuột: ô đó rộng ra + hàng của nó cao lên, khung tổng giữ nguyên.
const SPACE = [
  { src: "mat-tien", label: "Mặt tiền góc phố", alt: "Mặt tiền quán Chè Chút ở góc phố, dù đỏ và biển hiệu trước cửa", pos: "50% 62%", g: 1.6 },
  { src: "noi-that", label: "Bên trong quán", alt: "Bên trong quán: tường gạch treo poster bốn dòng Chút, đèn nón lá, bàn ghế gỗ mây", pos: "50% 45%", g: 1 },
  { src: "quay-order", label: "Quầy chè", alt: "Quầy chè với logo Chè Chút trên tường và hoạ tiết sóng đỏ", pos: "52% 42%", g: 1 },
  // 18/12: ẩn ảnh "Bốn dòng Chút" (tuong-poster) theo yêu cầu chủ quán — poster trong ảnh còn ghi giá set cũ.
  { src: "chen-va-ly", label: "Chén chè & ly Chút", alt: "Chén chè và ly giấy in logo Chè Chút trên bàn gỗ", pos: "48% 58%", g: 1 },
  { src: "met-che", label: "Mẹt Chút", alt: "Mẹt tre bốn chén chè nhìn từ trên xuống", pos: "52% 50%", g: 1 },
];
// 5 ảnh: hàng trên 2 ô (mặt tiền + bên trong), hàng dưới 3 ô (quầy, chén & ly, mẹt)
const SPACE_ROWS = [SPACE.slice(0, 2), SPACE.slice(2)];

export default function NgoiChut({ content }: { content: SiteContent["ngoiChut"] }) {
  const root = useRef<HTMLElement>(null);
  // 2 dải ảnh mobile tự trượt chậm phải → trái, lặp vòng; chạm/vuốt thì dừng cho người dùng lướt (xem useAutoScroll)
  const albumStrip = useRef<HTMLDivElement>(null);
  const spaceStrip = useRef<HTMLUListElement>(null);
  useAutoScroll(albumStrip);
  useAutoScroll(spaceStrip);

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
          <h2 id="ngoi-title" className="title-gilroy text-[clamp(2.6rem,6.4vw,5.2rem)] text-red-deep">
            {content.title}
          </h2>
          {/* Khung viền (chỉ stroke) giống phần Chuyện nhà Chút */}
          <div className="mt-6 max-w-[560px] rounded-[24px] border-2 border-brown p-5 bg-cream shadow-[6px_6px_0_var(--chut-brown)] md:p-8">
          <p className="text-pretty text-[17px] leading-relaxed text-brown md:text-lg"><RichText text={content.body} /></p>
          <ul className="mt-6 space-y-3 text-pretty text-[17px]">
            <li className="flex gap-3">
              <span className="mt-2 size-2 shrink-0 rounded-full bg-red" aria-hidden />
              <span>Mở cửa <strong className="tabular font-bold">8:00 – 22:00</strong> mỗi ngày</span>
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

        {/* Mobile: vuốt ngang. Mỗi ảnh rộng theo màn hình nhưng không cao quá phần nhìn thấy (trừ header + lề) → luôn xem trọn ảnh 2:3 */}
        <div ref={albumStrip} tabIndex={0} role="region" aria-label="Album ảnh quán, tự trượt, vuốt ngang để xem nhanh" className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:hidden">
          {[...ALBUM.slice(0, 9), ...ALBUM.slice(0, 9)].map((src, i) => (
            <div key={`${src}-${i}`} aria-hidden={i >= 9 || undefined} className="relative aspect-[2/3] w-[min(62vw,340px,calc((100svh-var(--header-h)-7rem)*2/3))] shrink-0 overflow-hidden rounded-[16px]">
              <Image src={src} alt={i >= 9 ? "" : ALTS} fill sizes="(max-width: 767px) 340px, 1px" className="object-cover" />
            </div>
          ))}
        </div>
      </div>

      {/* Không gian quán: lưới bento (desktop) / vuốt ngang (mobile) */}
      <div className="mx-auto max-w-[1320px] px-4 pt-16 md:px-8 md:pb-28 md:pt-20">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 md:mb-9">
          <h3 className="title-gilroy text-[clamp(1.9rem,3.6vw,3rem)] text-brown">Không gian nhà Chút</h3>
          <p className="max-w-[440px] text-pretty text-[17px] leading-relaxed text-brown-soft">
            Góc phố An Cựu, tường gạch, đèn nón lá và bốn dòng Chút trên tường. Ghé Chút là thấy Huế liền.
          </p>
        </div>

        <div data-kg-grid className="kg-grid hidden md:flex">
          {SPACE_ROWS.map((row, r) => (
            <ul key={r} className="kg-row" style={{ "--rg": r === 0 ? 1.12 : 1 } as CSSProperties}>
              {row.map((s) => (
                <li key={s.src} data-kg className="kg-tile" style={{ "--g": s.g } as CSSProperties}>
                  <Image
                    src={`/images/khong-gian/kg-${s.src}.webp`}
                    alt={s.alt}
                    fill
                    sizes="(max-width: 1320px) 62vw, 820px"
                    style={{ objectPosition: s.pos }}
                    className="object-cover"
                  />
                  <span className="kg-label" aria-hidden>{s.label}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>

        <ul
          tabIndex={0}
          ref={spaceStrip}
          aria-label="Ảnh không gian quán, tự trượt, vuốt ngang để xem nhanh"
          className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:hidden"
        >
          {[...SPACE, ...SPACE].map((s, i) => (
            <li key={`${s.src}-${i}`} aria-hidden={i >= SPACE.length || undefined} className="relative aspect-[4/3] w-[min(84vw,calc((100svh-var(--header-h)-7rem)*4/3))] shrink-0 overflow-hidden rounded-[16px]">
              <Image src={`/images/khong-gian/kg-${s.src}.webp`} alt={i >= SPACE.length ? "" : s.alt} fill sizes="84vw" style={{ objectPosition: s.pos }} className="object-cover" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
