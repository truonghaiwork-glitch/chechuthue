"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cart, cartCount, useCart } from "@/components/cart/store";
import { scrollToId } from "@/components/providers/SmoothScroll";
import { IconBag, IconClose, IconMenu } from "./Icons";
import SoundToggle from "./SoundToggle";
import GameButton from "@/components/game/GameButton";

export const NAV = [
  { id: "banner", label: "Trang chủ" }, // Hero (#top) đang ẩn → về banner (18/12: đổi chữ "Bé Chút" → "Trang chủ")
  { id: "menu", label: "Menu" },
  { id: "cau-chuyen", label: "Câu chuyện" },
  { id: "ngoi-chut", label: "Không gian" },
  { id: "lien-he", label: "Liên hệ" },
];

export default function Header() {
  const state = useCart();
  const count = cartCount(state);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("banner");
  const [open, setOpen] = useState(false);
  const [bumping, setBumping] = useState(false);
  const firstBump = useRef(state.bump);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      if (nearBottom) {
        setActiveId("lien-he");
        return;
      }
      let current = "banner";
      for (const n of NAV) {
        const el = document.getElementById(n.id);
        if (el && el.getBoundingClientRect().top <= 148) current = n.id;
      }
      setActiveId(current);
    };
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
      className={`fixed inset-x-0 top-0 z-[80] isolate [transform:translateZ(0)] transition-[background-color,box-shadow] duration-300 ${
        scrolled || open
          ? "on-dark bg-brown-deep shadow-[0_8px_24px_-14px_rgb(0_0_0/0.6)] md:bg-brown-deep/95 md:backdrop-blur-sm"
          : "on-dark bg-brown-deep md:bg-brown-deep/95 md:backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-[var(--header-h)] max-w-[1320px] items-center gap-4 px-4 max-sm:gap-2 max-[374px]:px-3 md:px-8">
        <a href="#banner" onClick={go("banner")} className="flex min-h-11 shrink-0 items-center" aria-label="Chè Chút — về đầu trang" translate="no">
          <Image src="/brand/logo-chinh-am.svg" alt="Chè Chút" width={64} height={57} priority className="h-11 w-auto sm:h-12" />
        </a>
        <nav aria-label="Điều hướng chính" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => {
              const active = activeId === n.id;
              return (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    onClick={go(n.id)}
                    aria-current={active ? "true" : undefined}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-[15px] transition-colors ${
                      active
                        ? "bg-cream/15 font-bold text-yellow ring-1 ring-yellow/45"
                        : "font-medium text-cream hover:bg-cream/10 hover:text-yellow"
                    }`}
                  >
                    {active && <span aria-hidden className="size-1.5 rounded-full bg-yellow" />}
                    {n.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 max-sm:gap-1 lg:ml-2">
          <GameButton />
          <SoundToggle />
          <button
            type="button"
            onClick={() => cart.open()}
            aria-label={count > 0 ? `Mở giỏ hàng (${count} món)` : "Mở giỏ hàng"}
            className="btn relative !min-h-11 !px-4 max-sm:!px-3 bg-yellow text-brown shadow-[0_4px_0_var(--chut-brown)] hover:bg-cream"
          >
            <IconBag />
            {/* tên đọc được = chữ đang hiện: "Giỏ hàng 2 món" (mobile ẩn chữ nhưng vẫn đọc) */}
            <span className="sr-only sm:not-sr-only">Giỏ hàng </span>
            <span
              className={`tabular grid min-w-6 place-items-center rounded-full bg-brown px-1.5 text-sm font-bold text-yellow ${bumping ? "animate-bump" : ""}`}
            >
              {count}
            </span>
            <span className="sr-only"> món</span>
          </button>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full text-cream lg:hidden"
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
        aria-hidden={!open}
        className={`grid overflow-hidden transition-[grid-template-rows] duration-300 ease-[var(--ease-out)] lg:hidden ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <ul className={`min-h-0 px-4 ${open ? "pb-3" : "pb-0"}`} inert={!open}>
          {NAV.map((n) => {
            const active = activeId === n.id;
            return (
              <li key={n.id} className="border-t border-cream/15 first:border-t-0">
                <a
                  href={`#${n.id}`}
                  onClick={go(n.id)}
                  aria-current={active ? "true" : undefined}
                  className={`flex min-h-12 items-center gap-2.5 font-display text-xl ${
                    active ? "font-extrabold text-yellow" : "font-semibold text-cream"
                  }`}
                >
                  {active && <span aria-hidden className="size-2 rounded-full bg-yellow" />}
                  {n.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
