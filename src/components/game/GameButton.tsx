"use client";
// Nút mở mini game "Chút Bay", nằm bên trái nút âm lượng trên header.
// Dùng createPortal ra document.body để popup không bị kẹt trong stacking/containing block (backdrop-blur) của <header>.
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const ChutBay = dynamic(() => import("./ChutBay"), { ssr: false });

export default function GameButton() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Chơi mini game Chút Bay"
        title="Chơi mini game Chút Bay"
        className="group relative mr-0.5 inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-yellow shadow-[0_3px_0_#48190C] ring-2 ring-brown/80 transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow active:translate-y-[2px] active:scale-95"
      >
        <span className="flex size-full items-end justify-center overflow-hidden rounded-full">
          <Image
            src="/images/game/chut-icon.webp"
            alt=""
            width={44}
            height={44}
            className="size-10 translate-y-0.5 object-contain transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110"
          />
        </span>
        <span
          className="pointer-events-none absolute -right-1.5 -top-1 rounded-full border border-brown bg-red-deep px-1.5 text-[10px] font-extrabold tracking-wide leading-[15px] text-cream shadow-[0_1px_0_#48190C]"
          aria-hidden
        >
          GAME
        </span>
      </button>
      {mounted && open && createPortal(<ChutBay onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}
