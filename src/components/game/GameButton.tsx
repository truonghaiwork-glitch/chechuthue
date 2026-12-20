"use client";
// Nút mở mini game "Chút Bay", nằm bên trái nút âm lượng trên header.
// Đồng bộ icon trên header theo nhân vật người chơi đang chọn (Bé Chè hoặc Bé Chút).
// Trước khi khách bấm mở lần đầu trong lượt truy cập, icon nhún nhẹ mỗi 7s để gợi sự tò mò (tự tắt sau khi đã mở hoặc reduced-motion).
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CHAR_EVENT, CHAR_KEY, charIconSrc, type CharId } from "./chars";

const ChutBay = dynamic(() => import("./ChutBay"), { ssr: false });

export default function GameButton() {
  const [open, setOpen] = useState(false);
  const [playedOnce, setPlayedOnce] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [char, setChar] = useState<CharId>("chut");

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(CHAR_KEY);
      if (saved === "che" || saved === "chut") setChar(saved);
    } catch {
      /* bỏ qua */
    }
    const onChar = (e: Event) => {
      const next = (e as CustomEvent<CharId>).detail;
      if (next === "che" || next === "chut") setChar(next);
    };
    window.addEventListener(CHAR_EVENT, onChar);
    return () => window.removeEventListener(CHAR_EVENT, onChar);
  }, []);

  const iconSrc = charIconSrc(char);

  const handleOpen = () => {
    setPlayedOnce(true);
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Chơi mini game Chút Bay"
        title="Chơi mini game Chút Bay"
        className={`group relative mr-0.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-yellow shadow-[0_3px_0_#48190C] ring-2 ring-brown/80 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow active:translate-y-[2px] active:scale-95 ${
          !playedOnce && !open ? "animate-[game-nudge_7s_ease-in-out_infinite] motion-reduce:animate-none" : ""
        }`}
      >
        <span className="flex size-full items-center justify-center overflow-hidden rounded-full">
          <Image
            src={iconSrc}
            unoptimized
            alt=""
            width={44}
            height={44}
            className="size-10 -translate-y-0.5 object-contain transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
          />
        </span>
        <span
          className="pointer-events-none absolute left-1/2 top-[calc(100%-10px)] flex -translate-x-1/2 flex-col items-center whitespace-nowrap rounded-[7px] border border-brown bg-red-deep px-1.5 py-px text-center font-extrabold leading-none text-cream shadow-[0_1px_0_#48190C]"
          aria-hidden
        >
          <span className="text-[9.5px] tracking-wide">GAME</span>
          <span className="mt-px text-[8px] tracking-[0.04em] text-yellow">CHÚT BAY</span>
        </span>
      </button>
      {mounted && open && createPortal(<ChutBay onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}
