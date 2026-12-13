import Image from "next/image";
import type { Product } from "@/data/menu";
import type { SiteContent } from "@/data/content";
import BowlRing from "@/components/hero/BowlRing";
import HeroCtas from "@/components/hero/HeroCtas";
import FloatingSeeds from "@/components/hero/SeedsLazy";

export default function Hero({ bowls, content }: { bowls: Product[]; content: SiteContent["hero"] }) {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-cream pt-[var(--header-h)]">
      {/* hoạ tiết sóng nhận diện ở chân Hero, trôi chậm và mờ dần lên trên */}
      <div aria-hidden className="pattern-layer red fade-top-only -z-10 !top-auto h-[38%] opacity-[0.05]">
        <i />
      </div>
      <FloatingSeeds />

      <h1 id="hero-title" className="sr-only">
        Chè Chút - Ẩm thực Chè Huế
      </h1>

      {/* Lời giới thiệu + CTA (desktop: bên trái) */}
      <div className="absolute left-8 top-[calc(var(--header-h)+19vh)] z-[60] hidden max-w-[360px] xl:left-[max(2rem,calc((100vw-1320px)/2+2rem))] lg:block">
        <p className="hero-rise max-w-[280px] text-[17px] leading-relaxed text-brown" style={{ animationDelay: "520ms" }}>
          {content.intro}
        </p>
        <HeroCtas />
      </div>

      {/* Mobile/tablet: CTA xem menu ngay dưới header — mục tiêu chính của web là xem menu */}
      <div className="absolute inset-x-0 top-[calc(var(--header-h)+0.75rem)] z-[60] flex justify-center px-4 lg:hidden">
        <HeroCtas />
      </div>

      <div className="absolute right-8 top-[calc(var(--header-h)+21vh)] z-[60] hidden max-w-[300px] text-right xl:right-[max(2rem,calc((100vw-1320px)/2+2rem))] lg:block">
        <p className="hero-rise ml-auto max-w-[230px] font-label text-[16px] leading-snug text-brown-soft" style={{ animationDelay: "620ms" }}>
          Rê chuột vào chén để xem cận cảnh,
          <br />
          kéo vòng để đổi món
        </p>
        <p className="hero-rise mt-3 inline-block whitespace-nowrap rounded-[16px] border-2 border-red px-4 py-2.5 text-right font-label text-[17px] font-semibold leading-snug text-red" style={{ animationDelay: "700ms" }}>
          Mở cửa 8:00 – 22:00
          <br />
          75 Võ Nguyên Giáp, An Cựu, Huế
        </p>
      </div>

      <div className="absolute inset-x-0 bottom-0 top-[var(--header-h)] z-10">
        <BowlRing
          bowls={bowls}
          mascot={
            <div className="hero-mascot absolute bottom-0 left-1/2 h-[74%] w-[min(100vw,600px)] -translate-x-1/2 md:h-[76%] lg:h-[80%]">
              <div className="hero-wiggle absolute inset-0">
              <Image
                src="/images/hero/be-chut-1280.webp"
                alt="Bé Chút đội nón lá, quàng khăn đỏ, dang tay chào bạn"
                fill
                sizes="(max-width: 767px) 86vw, 560px"
                className="mascot-shadow object-contain object-bottom"
              />
              </div>
              {/* Bong bóng thoại bật lên */}
              <p
                role="status"
                className="bubble-loop text-left absolute left-[50%] top-[2%] w-max max-w-[44vw] rounded-[20px] rounded-bl-[4px] bg-red-deep px-4 py-2.5 font-display text-[clamp(0.95rem,1.6vw,1.2rem)] font-semibold leading-snug text-cream shadow-[0_14px_30px_-14px_rgb(168_57_31/0.8)] md:left-[64%] md:top-[10%] md:px-5 md:py-3"
              >
                <span className="bubble-loop-text block">
                  {content.greeting.split(/(?<=[!?.])\s+/).map((part, i) => (
                    <span key={i} className="whitespace-nowrap">
                      {i > 0 && <br className="md:hidden" />}
                      {i > 0 && <span className="hidden md:inline"> </span>}
                      {part}
                    </span>
                  ))}
                </span>
              </p>
            </div>
          }
        />
      </div>
    </section>
  );
}
