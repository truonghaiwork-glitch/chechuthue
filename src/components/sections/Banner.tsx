// Banner đầu trang: poster "Ngồi Chút! Tập #5" (xuất từ Poster/Che Chut - ngoi chut (food ad).psd).
// Poster dọc 4:5 đặt giữa, hai bên là chính poster phóng to + làm mờ để lấp kín màn hình ngang.
// Dưới cùng có nút cuộn xuống Hero/Menu.
import Image from "next/image";

const SRC = "/images/banner/ngoi-chut-tap5-1536.webp";

export default function Banner() {
  return (
    <section
      id="banner"
      aria-label="Banner Chút Chút Series — Ngồi Chút! tập 5"
      className="relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-brown-deep px-4 pb-20 pt-[calc(var(--header-h)+1rem)]"
    >
      {/* nền: chính poster, phóng to và làm mờ (ảnh 48px nên rất nhẹ) */}
      <Image
        src="/images/banner/ngoi-chut-tap5-blur.webp"
        alt=""
        fill
        sizes="100vw"
        className="-z-20 scale-110 object-cover opacity-80 blur-2xl"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(28_12_6/0.15)_0%,rgb(28_12_6/0.7)_100%)]" />

      <div className="relative w-full max-w-[min(100%,calc((100svh-var(--header-h)-6.5rem)*0.8))]">
        <Image
          src={SRC}
          alt="Poster Chút Chút Series — Ngồi Chút! tập 5: khám phá đặc sản chè Huế cùng hai khách mời Remvy và Saomai, bên bàn chè Hạt Sen Long Nhãn, Khoai Tía, Bột Lọc Heo Quay, Khoai Môn"
          width={1536}
          height={1920}
          priority
          sizes="(max-width: 767px) 92vw, 720px"
          className="h-auto w-full rounded-[18px] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)] ring-2 ring-cream/80 md:rounded-[24px]"
        />
      </div>

      <a
        href="#top"
        className="absolute bottom-5 left-1/2 inline-flex min-h-11 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-cream/95 px-5 font-label text-[16px] font-bold text-brown shadow-[0_4px_0_var(--chut-brown)] ring-2 ring-brown transition-transform duration-300 hover:-translate-y-0.5"
      >
        Cuộn xuống xem chè
        <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="banner-nudge">
          <path d="M12 5v14M5 12l7 7 7-7" />
        </svg>
      </a>
    </section>
  );
}
