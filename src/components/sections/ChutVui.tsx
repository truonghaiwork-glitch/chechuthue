"use client";
// Phần ngay sau Hero: 2 ảnh động (Ảnh động/2.gif, 5.gif) đã chuyển sang MP4 lặp vòng cho nhẹ.
// Trình bày như 2 tấm ảnh lấy liền viền trắng, nghiêng nhẹ; rê chuột (hoặc Tab tới) thì thẳng lại và phóng to để xem rõ.
// Giảm chuyển động → hiện ảnh tĩnh, không tự chạy.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const CLIPS = [
  { src: "/images/vui/chut-vui-2.mp4", poster: "/images/vui/chut-vui-2.jpg", alt: "Cô gái mặc áo dài trắng cười tươi, múc chè bên mẹt Chút", tilt: "-rotate-[4deg]", caption: "Múc một Chút" },
  { src: "/images/vui/chut-vui-5.mp4", poster: "/images/vui/chut-vui-5.jpg", alt: "Cô gái đội nón lá mở nắp chén chè đầy bất ngờ", tilt: "rotate-[4deg]", caption: "Mở nắp là mê" },
];

export default function ChutVui() {
  const [reduced, setReduced] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // Chỉ phát 2 video vòng lặp khi section đang trong vùng nhìn thấy (tiết kiệm GPU/giải mã video trên điện thoại)
  useEffect(() => {
    if (reduced || !rootRef.current) return;
    const el = rootRef.current;
    const io = new IntersectionObserver(
      ([entry]) => {
        const videos = el.querySelectorAll("video");
        videos.forEach((v) => {
          if (entry.isIntersecting) {
            void v.play().catch(() => {});
          } else {
            v.pause();
          }
        });
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <section id="chut-vui" ref={rootRef} aria-labelledby="vui-title" className="on-dark relative overflow-hidden bg-red-deep py-20 text-cream md:py-28">
      <div className="relative mx-auto grid max-w-[1320px] items-center gap-12 px-4 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <h2 id="vui-title" className="title-gilroy text-[clamp(2.4rem,5.6vw,4.6rem)] text-yellow">
            MỘT CHÚT VUI
          </h2>
          <p className="mt-4 max-w-[40ch] text-[17px] leading-relaxed text-cream/90 md:text-lg">
            Ghé quán, gọi một mẹt, bấm vài tấm hình — ở nhà Chút, ăn chè là phải vui{" "}một{" "}Chút.
          </p>
        </div>

        <div className="flex items-start justify-center gap-4 sm:gap-8">
          {CLIPS.map((c, i) => (
            <figure
              key={c.src}
              tabIndex={0}
              className={`group relative w-[min(42vw,260px)] ${c.tilt} rounded-[18px] bg-cream p-2.5 pb-3 shadow-[0_30px_50px_-28px_rgb(43_20_11/0.6)] transition-[transform,box-shadow] duration-[700ms] ease-[cubic-bezier(.16,1,.3,1)] hover:z-10 hover:-translate-y-2 hover:rotate-0 hover:scale-[1.22] hover:shadow-[0_44px_70px_-26px_rgb(43_20_11/0.75)] focus-visible:z-10 focus-visible:rotate-0 focus-visible:scale-[1.22] motion-reduce:transition-none sm:p-3 sm:pb-4 ${i === 0 ? "origin-right" : "mt-10 origin-left"}`}
            >
              <div className="relative aspect-[354/720] overflow-hidden rounded-[12px] bg-paper">
                {reduced ? (
                  <Image src={c.poster} alt={c.alt} fill sizes="(max-width: 640px) 52vw, 320px" className="object-cover" />
                ) : (
                  <video
                    className="absolute inset-0 size-full object-cover"
                    src={c.src}
                    poster={c.poster}
                    muted
                    loop
                    playsInline
                    preload="none"
                    aria-label={c.alt}
                  />
                )}
              </div>
              <figcaption className="mt-2.5 text-center font-display text-[clamp(0.95rem,1.6vw,1.15rem)] font-bold text-brown">{c.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
