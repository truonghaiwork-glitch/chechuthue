"use client";
// Bong bóng chat nhỏ ở góc dưới phải: mở Zalo nhà Chút. Lời chào tự hiện sau vài giây, đóng được.
// Nút "Lên đầu trang" xếp ngay trên bong bóng chat ở góc phải (21/12: bỏ vị trí giữa đáy màn hình vì đè lên nội dung,
// vd. nhãn Best-seller trong menu): chỉ hiện khi đã cuộn qua Banner.
// Mobile: bong bóng chat ẩn hẳn — nút "Đặt Zalo" đã nằm trong MobileActionBar (benchmark 21/12, #2).
// Nút "Lên đầu trang" tự lặn xuống khi khách cuộn xuống, nằm ngay trên thanh đáy.
import { useEffect, useState } from "react";
import { cartCount, useCart } from "@/components/cart/store";
import { SITE } from "@/data/content";
import { IconChat, IconClose } from "./Icons";

export default function ChatBubble() {
  const cartState = useCart();
  const hasMobileCartBar = cartCount(cartState) > 0 && !cartState.open;
  const [hint, setHint] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [away, setAway] = useState(false);
  const [deep, setDeep] = useState(false);

  const toTop = () => {
    if (window.__lenis) window.__lenis.scrollTo(0);
    else
      window.scrollTo({
        top: 0,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
  };

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      // nút lên đầu trang: chỉ hiện sau khi đã cuộn hẳn qua Banner (tránh đè mũi tên cuộn xuống)
      setDeep(window.scrollY > window.innerHeight * 1.15);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (Math.abs(y - last) < 8) return;
        setAway(y > last && y > 240);
        last = y;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => setHint(true), 4500);
    const h = window.setTimeout(() => setHint(false), 12000);
    return () => {
      clearTimeout(t);
      clearTimeout(h);
    };
  }, []);

  return (
    <>
      {/* Nút "Lên đầu trang": xếp thẳng hàng phía trên nút chat (chat 56px, nút này 44px → lệch vào 6px cho thẳng tâm) */}
      <button
        type="button"
        onClick={toTop}
        aria-label="Lên đầu trang"
        tabIndex={deep ? 0 : -1}
        aria-hidden={!deep}
        className={`fixed right-6 z-[75] grid size-11 place-items-center rounded-full bg-cream text-brown shadow-[0_10px_24px_-12px_rgb(43_20_11/0.7)] ring-2 ring-brown transition-[transform,opacity,bottom] duration-300 ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:bg-yellow active:scale-90 md:bottom-[88px] md:right-8 ${
          // mobile: luôn có một thanh ở đáy (MobileActionBar hoặc MobileCartBar) → nút nằm ngay trên thanh đó
          "max-md:bottom-[88px]"
        } ${
          deep && !(hint && !dismissed)
            ? away
              ? "max-md:pointer-events-none max-md:translate-y-2 max-md:opacity-0 md:opacity-100"
              : "opacity-100"
            : deep
              ? "max-md:pointer-events-none max-md:opacity-0 md:opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
        }`}
      >
        <svg
          aria-hidden="true"
          focusable="false"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </button>

      {/* Bong bóng chat Zalo ở góc dưới phải */}
      <aside
        aria-label="Nhắn tin tư vấn"
        className={`fixed right-4 z-[75] flex flex-col items-end gap-2 max-md:hidden transition-[transform,opacity,bottom] duration-300 ease-[var(--ease-out)] focus-within:translate-y-0 focus-within:opacity-100 md:bottom-6 md:right-6 md:flex-row ${
          hasMobileCartBar ? "max-md:bottom-[92px]" : "max-md:bottom-4"
        } ${
          away
            ? "max-md:pointer-events-none max-md:translate-y-2 max-md:opacity-0"
            : ""
        }`}
      >
        {hint && !dismissed && (
          <div className="relative flex animate-[bubble-pop_0.6s_var(--ease-spring)_both] items-start gap-1 rounded-[16px] rounded-br-[4px] bg-cream py-2 pl-3.5 pr-1 text-[14px] font-semibold text-brown shadow-[0_12px_28px_-12px_rgb(43_20_11/0.55)] ring-1 ring-brown/10 md:mb-2">
            <span className="py-1">Cần tư vấn? Nhắn Chút nè!</span>
            <button
              type="button"
              aria-label="Ẩn lời nhắn"
              onClick={() => setDismissed(true)}
              className="relative grid size-8 place-items-center rounded-full after:absolute after:-inset-1.5 after:content-[''] text-brown-soft hover:bg-paper hover:text-brown"
            >
              <IconClose size={16} />
            </button>
          </div>
        )}
        <a
          href={SITE.zalo}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Nhắn tin với Chè Chút qua Zalo"
          className="grid size-14 shrink-0 place-items-center rounded-full bg-brown text-cream shadow-[0_14px_30px_-12px_rgb(43_20_11/0.75)] ring-2 ring-cream/90 transition-transform duration-300 ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:bg-blue-deep active:scale-95"
        >
          <IconChat size={24} />
        </a>
      </aside>
    </>
  );
}
