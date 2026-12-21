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
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Chơi mini game Chút Bay"
        title="Chơi mini game Chút Bay"
        className="group relative inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-cream/10 px-2 text-[14px] sm:gap-2 font-medium text-cream ring-1 ring-cream/15 transition-[background-color,transform] duration-150 hover:bg-cream/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow active:scale-[0.98] sm:px-3.5"
      >
        <span className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-cream/15">
          <Image
            src={iconSrc}
            unoptimized
            alt=""
            width={32}
            height={32}
            className="size-7 object-contain"
          />
        </span>
        {/* Màn rất hẹp (< 360px) không đủ chỗ: chỉ hiện icon, tên vẫn đọc qua aria-label */}
        <span className="whitespace-nowrap text-[13px] max-[359px]:hidden sm:text-[14px]">Chút Bay</span>
      </button>
      {mounted && open && createPortal(<ChutBay onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}
