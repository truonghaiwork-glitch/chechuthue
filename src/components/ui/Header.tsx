"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cart, cartCount, useCart } from "@/components/cart/store";
import { scrollToId } from "@/components/providers/SmoothScroll";
import { IconBag, IconClose, IconMenu } from "./Icons";
import SoundToggle from "./SoundToggle";

export const NAV = [
  { id: "top", label: "Bé Chút" },
  { id: "menu", label: "Menu" },
  { id: "cau-chuyen", label: "Câu chuyện" },
  { id: "ngoi-chut", label: "Không gian" },
  { id: "lien-he", label: "Liên hệ" },
];

export default function Header() {
  const state = useCart();
  const count = cartCount(state);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [bumping, setBumping] = useState(false);
  const firstBump = useRef(state.bump);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (state.bump === firstBump.current) return;
    setBumping(true);
    const t = setTimeout(() => setBumping(false), 520);
    return () => clearTimeout(t);
  }, [state.bump]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToId(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[80] transition-[background-color,box-shadow] duration-300 ${
        scrolled || open ? "bg-cream/95 shadow-[0_8px_24px_-18px_rgb(43_20_11/0.5)] backdrop-blur-sm" : "bg-cream/95 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-[var(--header-h)] max-w-[1320px] items-center gap-4 px-4 md:px-8">
        <a href="#banner" onClick={go("banner")} className="flex min-h-11 items-center" aria-label="Chè Chút — về đầu trang" translate="no">
          <Image src="/brand/logo-chinh-duong.svg" alt="Chè Chút" width={64} height={57} priority className="h-[50px] w-auto" />
        </a>
        <nav aria-label="Điều hướng chính" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={go(n.id)}
                  className="inline-flex min-h-11 items-center rounded-full px-3.5 text-[15px] font-medium text-brown transition-colors hover:bg-red/10 hover:text-red-deep"
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-2">
          <SoundToggle />
          <button
            type="button"
            onClick={() => cart.open()}
            className="btn relative !min-h-11 !px-4 bg-blue text-cream shadow-[0_6px_18px_-8px_rgb(14_87_119/0.7)] hover:bg-blue-deep"
            aria-label={`Giỏ hàng, ${count} món`}
          >
            <IconBag />
            <span className="hidden sm:inline">Giỏ hàng</span>
            <span
              className={`tabular grid min-w-6 place-items-center rounded-full bg-cream px-1.5 text-sm font-bold text-blue-deep ${bumping ? "animate-bump" : ""}`}
              aria-hidden
            >
              {count}
            </span>
          </button>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full text-brown lg:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Đóng menu" : "Mở menu"}
          >
            {open ? <IconClose size={24} /> : <IconMenu size={24} />}
          </button>
        </div>
      </div>
      <nav
        id="mobile-nav"
        aria-label="Điều hướng di động"
        className={`grid overflow-hidden transition-[grid-template-rows] duration-500 ease-[var(--ease-out)] lg:hidden ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <ul className="min-h-0 px-4 pb-1" inert={!open}>
          {NAV.map((n) => (
            <li key={n.id} className="border-t border-brown/12 first:border-t-0">
              <a href={`#${n.id}`} onClick={go(n.id)} className="flex min-h-12 items-center font-display text-xl font-semibold text-brown">
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
