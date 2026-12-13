"use client";
// Bong bóng chat nhỏ ở góc dưới phải: mở Zalo nhà Chút. Lời chào tự hiện sau vài giây, đóng được.
// Nút "Lên đầu trang" nằm ngay trên bong bóng: chỉ hiện khi đã cuộn qua Banner.
// Mobile: tự lặn xuống khi khách cuộn xuống (để không che nút "+ giá" của món), hiện lại khi cuộn lên.
import { useEffect, useState } from "react";
import { SITE } from "@/data/content";
import { IconChat, IconClose } from "./Icons";

export default function ChatBubble() {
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
      // nút lên đầu trang: cập nhật ngay, không chờ khung hình
      setDeep(window.scrollY > window.innerHeight * 0.8);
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
    <aside
      aria-label="Nhắn tin tư vấn"
      className={`fixed bottom-[96px] right-4 z-[75] flex items-end gap-2 transition-[transform,opacity] duration-500 ease-[var(--ease-out)] focus-within:translate-y-0 focus-within:opacity-100 md:bottom-6 md:right-6 ${
        away
          ? "max-md:pointer-events-none max-md:translate-y-[140%] max-md:opacity-0"
          : ""
      }`}
    >
      {hint && !dismissed && (
        <div className="relative mb-2 flex animate-[bubble-pop_0.6s_var(--ease-spring)_both] items-start gap-1 rounded-[16px] rounded-br-[4px] bg-cream py-2 pl-3.5 pr-1 text-[14px] font-semibold text-brown shadow-[0_12px_28px_-12px_rgb(43_20_11/0.55)] ring-1 ring-brown/10">
          <span className="py-1">Cần tư vấn? Nhắn Chút nè!</span>
          <button
            type="button"
            aria-label="Ẩn lời nhắn"
            onClick={() => setDismissed(true)}
            className="relative grid size-8 place-items-center rounded-full after:absolute after:-inset-1.5 after:content-[''] text-brown-soft hover:bg-paper hover:text-brown"
          >
            <IconClose size={14} />
          </button>
        </div>
      )}
      {/* mobile: hai nút nằm ngang để cụm nút chỉ cao bằng một nút, ít che nút "+" ở mép phải; desktop: chồng dọc */}
      <div className="flex items-center gap-2 md:flex-col md:gap-3">
        <button
          type="button"
          onClick={toTop}
          aria-label="Lên đầu trang"
          tabIndex={deep ? 0 : -1}
          aria-hidden={!deep}
          className={`grid size-11 place-items-center rounded-full bg-cream text-brown shadow-[0_10px_24px_-12px_rgb(43_20_11/0.7)] ring-2 ring-brown transition-[transform,opacity] duration-300 ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:bg-yellow active:scale-90 ${
            deep ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0 max-md:hidden"
          }`}
        >
          <svg
            aria-hidden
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
        <a
          href={SITE.zalo}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Nhắn tin với Chè Chút qua Zalo"
          className="grid size-14 shrink-0 place-items-center rounded-full bg-brown text-cream shadow-[0_14px_30px_-12px_rgb(43_20_11/0.75)] ring-2 ring-cream/90 transition-transform duration-300 ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:bg-blue-deep active:scale-95"
        >
          <IconChat size={26} />
        </a>
      </div>
    </aside>
  );
}
