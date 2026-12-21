"use client";
// Câu chuyện — nền sông Hương & cầu Trường Tiền. Ghim phần, cuộn để "tua" 30 frame Bé Chút nhảy nhót
// (vẽ lên canvas), các chương chuyện lần lượt hiện ra. Reduced-motion: không ghim, hiện đủ các chương.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SiteContent } from "@/data/content";
import RichText from "@/components/ui/RichText";

gsap.registerPlugin(ScrollTrigger);
const FRAMES = 30;
const FW = 1022; // frame đã cắt bán thân, xuất 1300px cao cho nét
const FH = 1300;

export default function Story({ content }: { content: SiteContent["story"] }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [chapter, setChapter] = useState(0);
  const [animated, setAnimated] = useState(false);
  const chapters = content.chapters;

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const imgs: HTMLImageElement[] = [];
    let current = -1;
    const draw = (i: number) => {
      const img = imgs[i];
      if (!img || !img.complete || i === current) return;
      current = i;
      // khớp tỷ lệ frame; trên mobile giảm độ phân giải đệm xuống tối đa 512px rộng (giảm ~75% pixel vẽ mỗi lần cuộn)
      const natW = img.naturalWidth || FW;
      const natH = img.naturalHeight || FH;
      const isMobile = window.innerWidth < 768;
      const scale = isMobile && natW > 512 ? 512 / natW : 1;
      const w = Math.round(natW * scale);
      const h = Math.round(natH * scale);
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
    };
    // tải frame khi phần sắp vào màn hình
    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      for (let i = 0; i < FRAMES; i++) {
        const im = new window.Image();
        im.decoding = "async";
        im.src = `/images/story/ban-than-${i}.webp` /* tên mới để không dùng nhầm cache frame cũ */;
        if (i === 0) im.onload = () => draw(0);
        imgs.push(im);
      }
    };
    const io = new IntersectionObserver(([e]) => e.isIntersecting && load(), { rootMargin: "120% 0px" });
    io.observe(root.current!);

    if (reduced) {
      load();
      const t = setInterval(() => imgs[14]?.complete && (current = -1, draw(14), clearInterval(t)), 200);
      return () => {
        io.disconnect();
        clearInterval(t);
      };
    }

    setAnimated(true);
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: "top top",
      end: () => `+=${window.innerHeight * 2.6}`,
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        // 2 vòng nhảy trong suốt đoạn ghim
        const f = Math.floor(self.progress * (FRAMES * 2 - 1)) % FRAMES;
        draw(f);
        setChapter(Math.min(chapters.length - 1, Math.floor(self.progress * chapters.length * 0.999)));
      },
    });
    return () => {
      io.disconnect();
      st.kill();
    };
  }, [chapters.length]);

  // ScrollTrigger được tạo trước khi bố cục "ghim" (min-h 100svh) render → tính lại pin-spacer và mọi trigger bên dưới
  useEffect(() => {
    if (animated) ScrollTrigger.refresh();
  }, [animated]);

  return (
    <section id="cau-chuyen" ref={root} aria-labelledby="story-title" className="on-dark relative isolate overflow-hidden bg-brown-deep text-cream lg:h-[100svh]">
      {/* ảnh gốc chỉ rộng 735px: làm mờ mạnh có chủ đích + phủ màu Nâu ấm để không lộ vỡ hạt khi phóng full màn hình */}
      <Image src="/images/story/cau-truong-tien.webp" alt="" fill sizes="100vw" quality={90} className="-z-20 object-cover object-[50%_55%]" />
      {/* Lớp ảnh mờ phủ lên (chỉ bật từ md trở lên để tránh GPU mobile phải xử lý blur-[14px] + mask khi ghim cuộn) */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20 hidden overflow-hidden [mask-image:linear-gradient(to_right,#000_0%,#000_25%,transparent_80%)] [-webkit-mask-image:linear-gradient(to_right,#000_0%,#000_25%,transparent_80%)] md:block"
      >
        <Image src="/images/story/cau-truong-tien.webp" alt="" fill sizes="100vw" quality={90} className="object-cover object-[50%_55%] blur-[14px]" />
      </div>
      {/* Mép trên/dưới tan về đúng màu Nâu Sô-cô-la của Khách nói Chút và Xem Chút → không lộ đường nối ảnh */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,var(--chut-brown-deep)_0px,rgb(42_15_8/0.6)_90px,rgb(42_15_8/0)_clamp(160px,22vh,260px)),linear-gradient(to_top,var(--chut-brown-deep)_0px,rgb(42_15_8/0.6)_90px,rgb(42_15_8/0)_clamp(160px,22vh,260px)),linear-gradient(to_bottom,rgb(28_12_6/0.45)_0%,rgb(42_15_8/0.3)_45%,rgb(42_15_8/0.15)_75%,rgb(42_15_8/0.3)_100%)]" />

      <div className={`mx-auto grid h-full max-w-[1320px] items-center gap-8 px-4 md:px-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)] ${animated ? "min-h-[100svh] py-[calc(var(--header-h)+1rem)] max-md:flex max-md:h-[100svh] max-md:flex-col max-md:items-stretch max-md:gap-2 max-md:pb-3" : "py-20 md:py-28"}`}>
        <div>
          <h2 id="story-title" className="title-gilroy text-[clamp(2.2rem,4.6vw,4rem)] text-yellow [text-shadow:0_2px_18px_rgb(28_12_6/0.7)]">
            {content.title}
          </h2>
          <p className="mt-3 font-label text-[17px] text-cream [text-shadow:0_1px_8px_rgb(28_12_6/0.9)]">Bên dòng Hương, dưới bóng cầu Trường Tiền</p>

          {animated ? (
            <div className="relative mt-5 min-h-[232px] max-w-[620px] md:mt-10 md:min-h-[272px]" aria-live="polite">
              {chapters.map((ch, i) => (
                <article
                  key={ch.heading}
                  aria-hidden={i !== chapter}
                  className={`absolute inset-x-0 top-0 rounded-[24px] border-2 border-yellow/70 bg-brown-deep/85 p-5 transition-[opacity,transform] md:bg-brown-deep/70 md:p-8 md:backdrop-blur-[3px] md:transition-[opacity,transform,filter] duration-700 ease-[var(--ease-out)] ${
                    i === chapter ? "opacity-100 md:blur-0" : i < chapter ? "-translate-y-6 opacity-0 md:blur-[3px]" : "translate-y-6 opacity-0 md:blur-[3px]"
                  }`}
                >
                  <h3 className="whitespace-nowrap font-display text-[clamp(1.1rem,5vw,2.1rem)] font-bold leading-tight md:text-[clamp(1.25rem,2.6vw,2.1rem)]">{ch.heading}</h3>
                  <p className="text-justify-body mt-3 max-w-[52ch] text-[17px] leading-relaxed text-cream md:text-lg"><RichText text={ch.body} /></p>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-10 max-w-[620px] space-y-5">
              {chapters.map((ch) => (
                <article key={ch.heading} className="rounded-[24px] border-2 border-yellow/70 bg-brown-deep/85 p-5 md:bg-brown-deep/70 md:p-8 md:backdrop-blur-[3px]">
                  <h3 className="whitespace-nowrap font-display text-[clamp(1.1rem,5vw,1.5rem)] font-bold">{ch.heading}</h3>
                  <p className="text-justify-body mt-3 max-w-[60ch] text-[17px] leading-relaxed text-cream/85"><RichText text={ch.body} /></p>
                </article>
              ))}
            </div>
          )}

          {animated && (
            <div className="mt-3 flex gap-2 md:mt-8" aria-hidden>
              {chapters.map((_, i) => (
                <span key={i} className={`h-1.5 rounded-full transition-[width,background-color] duration-500 ${i === chapter ? "w-10 bg-yellow" : "w-4 bg-cream/30"}`} />
              ))}
            </div>
          )}
        </div>

        {/* mobile khi ghim: Bé Chút lấp phần còn lại của màn hình (không tràn xuống dưới) */}
        <div className={`relative mx-auto h-[34svh] min-h-[220px] w-full max-w-[560px] overflow-hidden md:order-first md:h-[86svh] ${animated ? "max-md:h-auto max-md:min-h-0 max-md:flex-1" : ""}`}>
          <div className={`relative mx-auto w-full max-w-[560px] ${animated ? "max-md:aspect-[1022/1300] max-md:h-full max-md:w-auto" : ""}`}>
            <canvas
              ref={canvas}
              width={FW}
              height={FH}
              role="img"
              aria-label="Bé Chút nhảy nhót vui vẻ"
              className={`fade-foot-long relative mx-auto block h-auto w-full ${animated ? "max-md:h-full max-md:w-auto" : ""}`}
            />
            {/* Bảng tên ngay dưới phần thân Bé Chút */}
            <p className="absolute left-1/2 top-[86%] -translate-x-1/2 -rotate-3 whitespace-nowrap rounded-full border-2 border-cream bg-red-deep px-6 py-2 font-display text-[clamp(1.1rem,2vw,1.5rem)] font-extrabold leading-none text-cream shadow-[0_14px_30px_-12px_rgb(0_0_0/0.6)] md:px-8 md:py-3">
              Bé Chút
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
