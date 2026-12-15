"use client";
// Popup khuyến mãi "Chè Chút Ngon — DEAL Ngọt Ngào" (21–25/12/2026).
// Hiện một lần mỗi phiên, sau màn hình chờ; tự tắt hẳn sau khi hết đợt. Thêm `?promo` vào URL để xem lại.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cart } from "@/components/cart/store";
import { IconClose } from "@/components/ui/Icons";

const KEY = "chechut-promo-deal-ngot-ngao";
// Hết đợt: hết ngày 25/12/2026 giờ Việt Nam
const END = new Date("2026-12-25T23:59:59+07:00").getTime();

export default function PromoPopup() {
  const [open, setOpen] = useState(false);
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
      <div aria-hidden className="absolute inset-0 bg-brown-deep/70 backdrop-blur-[2px]" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-title"
        className="promo-card relative w-[min(92vw,calc((100svh-9rem)*1100/1652),440px)]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="promo-title" className="sr-only">
          Chè Chút Ngon — DEAL Ngọt Ngào: giảm từ 15–50%, từ ngày 21 đến 25 tháng 12
        </h2>
        <div className="relative aspect-[1100/1652] overflow-hidden rounded-[20px] shadow-[0_40px_80px_-24px_rgb(0_0_0/0.7)] ring-2 ring-cream">
          <Image
            src="/images/posters/promo-deal-ngot-ngao-1512.webp"
            alt="Poster khuyến mãi Chè Chút Ngon — DEAL Ngọt Ngào, giảm từ 15 đến 50% từ ngày 21 đến 25 tháng 12, Bé Chút cùng chén chè Đậu Ngự và Đậu Ván"
            fill
            sizes="440px"
            className="object-cover"
          />
        </div>
        <button
          type="button"
          data-autofocus
          onClick={() => setOpen(false)}
          aria-label="Đóng ưu đãi"
          className="absolute right-2 top-2 sm:-right-3 sm:-top-3 grid size-11 place-items-center rounded-full border-2 border-cream bg-brown-deep text-cream shadow-[0_8px_20px_-8px_rgb(0_0_0/0.6)] transition-transform hover:scale-105 active:scale-95"
        >
          <IconClose size={20} />
        </button>
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              cart.open();
            }}
            className="btn btn-cream !min-h-12 !px-6"
          >
            Đặt chè nhận ưu đãi
          </button>
        </div>
      </div>
    </div>
  );
}
