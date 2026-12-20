"use client";
// Popup khuyến mãi "Chè Chút x ShopeeFood — Voucher chỉ từ 9K". (Poster cũ đã thay 19/12.)
// Nhiều ảnh: nút ‹ ›, chấm chuyển ảnh, phím ← →, vuốt ngang trên điện thoại.
// Hiện một lần mỗi phiên, sau màn hình chờ; tự tắt hẳn sau khi hết đợt. Thêm `?promo` vào URL để xem lại.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cart, cartCount, useCart } from "@/components/cart/store";
import { scrollToId } from "@/components/providers/SmoothScroll";
import { IconArrow, IconClose } from "@/components/ui/Icons";

const SLIDES = [
  // bật lại 21/12 và đưa lên đầu theo yêu cầu chủ quán — poster "Ngồi Chút!" tập 5 (4:5; khung tự đổi tỉ lệ theo poster, xem `ratio`)
  {
    src: "/images/posters/ngoi-chut-tap-5.webp",
    ratio: "1100 / 1375",
    alt: "Poster truyền hình Ngồi Chút! tập 5 — khám phá đặc sản chè Huế cùng khách mời Remvy và Saomai, phát sóng 20 giờ ngày 6 tháng 12 trên kênh Shopee.tivi",
  },
  {
    src: "/images/posters/promo-voucher-9k-1912.webp",
    ratio: "1100 / 1651",
    alt: "Poster ưu đãi Chè Chút x ShopeeFood — Freeship thả ga, Voucher chỉ từ 9K, nhập mã CHECHUTHUE cho đơn 99K giảm 15%",
  },
];

const KEY = "chechut-promo-voucher-9k";
// Hết đợt: hết ngày 25/12/2026 giờ Việt Nam
const END = new Date("2026-12-25T23:59:59+07:00").getTime();

export default function PromoPopup() {
  const cartState = useCart();
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const go = (d: number) => setIdx((i) => (i + d + SLIDES.length) % SLIDES.length);
  const touchX = useRef<number | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  // Chờ màn hình chờ tắt rồi mới hiện
  useEffect(() => {
    const force = new URLSearchParams(location.search).has("promo");
    if (!force && (Date.now() > END || sessionStorage.getItem(KEY))) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = () => {
      timer = setTimeout(() => {
        sessionStorage.setItem(KEY, "1");
        setOpen(true);
      }, 1400);
    };
    const html = document.documentElement;
    if (!html.classList.contains("splash-active")) {
      show();
      return () => clearTimeout(timer);
    }
    const mo = new MutationObserver(() => {
      if (!html.classList.contains("splash-active")) {
        mo.disconnect();
        show();
      }
    });
    mo.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => {
      mo.disconnect();
      clearTimeout(timer);
    };
  }, []);

  // Khoá cuộn, giữ focus trong popup, Esc để đóng
  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement as HTMLElement;
    window.__lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") setIdx((i) => (i + 1) % SLIDES.length);
      if (e.key === "ArrowLeft") setIdx((i) => (i - 1 + SLIDES.length) % SLIDES.length);
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("button, a[href]");
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          last.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      window.__lenis?.start();
      document.documentElement.style.overflow = "";
      lastFocus.current?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="promo-pop fixed inset-0 z-[120] grid place-items-center p-4" onClick={() => setOpen(false)}>
      <div aria-hidden className="absolute inset-0 bg-brown-deep/80 md:bg-brown-deep/70 md:backdrop-blur-[2px]" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-title"
        className="promo-card relative w-[min(92vw,calc((100svh-14rem)*1100/1652),440px)]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="promo-title" className="sr-only">
          Ưu đãi và tin mới của Chè Chút
        </h2>
        <div
          aria-roledescription="carousel"
          onClick={() => setOpen(false)}
          // khung viền co giãn đúng tỉ lệ poster đang xem (Ngồi Chút 4:5 thấp hơn voucher) → viền kem ôm sát poster
          style={{ aspectRatio: SLIDES[idx].ratio }}
          className="relative cursor-pointer overflow-hidden rounded-[20px] bg-brown-deep shadow-[0_40px_80px_-24px_rgb(0_0_0/0.7)] ring-2 ring-cream transition-[aspect-ratio] duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          }}
        >
          {/* Dải trượt ngang: mỗi ảnh chiếm trọn khung và có nền đặc riêng, ảnh trước trượt hẳn ra ngoài
              (khung overflow-hidden) → không bao giờ lộ viền/mép ảnh trước khi chuyển sang ảnh kia */}
          <div
            className="flex h-full transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none"
            style={{ transform: `translateX(-${idx * 100}%)` }}
          >
            {SLIDES.map((sl, i) => (
              <div
                key={sl.src}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} / ${SLIDES.length}`}
                aria-hidden={i !== idx}
                className={`relative h-full w-full shrink-0 overflow-hidden bg-brown-deep ${i === idx ? "" : "pointer-events-none"}`}
              >
                {/* lớp mờ của chính poster: chỉ lộ ra thoáng chốc khi khung đang co giãn giữa 2 tỉ lệ */}
                <Image src={sl.src} alt="" aria-hidden fill sizes="120px" loading="eager" className="scale-125 object-cover opacity-70 blur-xl" />
                <Image src={sl.src} alt={sl.alt} fill sizes="440px" loading="eager" className="object-contain" />
              </div>
            ))}
          </div>
        </div>
        {/* nút chuyển ảnh nằm ngoài poster (hàng dưới), không đè lên ảnh */}
        {SLIDES.length > 1 && (
          <div className="mt-3 flex items-center justify-center gap-2">
            <button type="button" onClick={() => go(-1)} aria-label="Ảnh trước" className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-cream bg-brown-deep text-cream shadow-[0_8px_20px_-8px_rgb(0_0_0/0.6)] transition-transform hover:scale-105 active:scale-95">
              <IconArrow size={20} className="rotate-180" />
            </button>
            <div className="flex">
              {SLIDES.map((sl, i) => (
                <button
                  key={sl.src}
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-label={`Xem ảnh ${i + 1}`}
                  aria-current={i === idx}
                  className="grid size-11 place-items-center"
                >
                  <span className={`block h-2.5 rounded-full transition-[width,background-color] duration-300 ${i === idx ? "w-7 bg-yellow" : "w-2.5 bg-cream/60"}`} />
                </button>
              ))}
            </div>
            <button type="button" onClick={() => go(1)} aria-label="Ảnh sau" className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-cream bg-brown-deep text-cream shadow-[0_8px_20px_-8px_rgb(0_0_0/0.6)] transition-transform hover:scale-105 active:scale-95">
              <IconArrow size={20} />
            </button>
          </div>
        )}
        <button
          type="button"
          data-autofocus
          onClick={() => setOpen(false)}
          aria-label="Đóng ưu đãi"
          className="absolute right-2 top-2 sm:-right-3 sm:-top-3 grid size-11 place-items-center rounded-full border-2 border-cream bg-brown-deep text-cream shadow-[0_8px_20px_-8px_rgb(0_0_0/0.6)] transition-transform hover:scale-105 active:scale-95"
        >
          <IconClose size={20} />
        </button>
        <div className="mt-1 flex justify-center">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              if (cartCount(cartState) > 0) cart.open();
              else requestAnimationFrame(() => scrollToId("menu"));
            }}
            className="btn btn-cream !min-h-12 !px-6"
          >
            Đặt chè nhận ưu đãi
          </button>
        </div>
        <p className="mt-2 text-center text-[14px] font-semibold text-cream/85">Ấn vào vùng bất kỳ để đóng</p>
      </div>
    </div>
  );
}
