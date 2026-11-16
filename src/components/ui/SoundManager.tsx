"use client";
// Gắn âm thanh chung: mở khoá âm thanh ở lần chạm đầu, phát tiếng "tách" khi bấm nút / chip / radio.
// Nút nào có âm riêng (thêm vào giỏ, mở giỏ…) thì tự chặn tiếng "tách" bằng sound.suppressTick().
// Thêm data-sound="off" vào phần tử để tắt tiếng cho riêng nó.
import { useEffect } from "react";
import { sound } from "@/lib/sound";

const CLICKABLE = 'button, a.btn, [role="radio"], [role="button"], input[type="radio"], input[type="checkbox"]';

export default function SoundManager() {
  useEffect(() => {
    const unlock = () => sound.unlock();
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.(CLICKABLE);
      if (!el || el.closest('[data-sound="off"]')) return;
      if (sound.tickSuppressed()) return;
      sound.play("tick");
    };
    window.addEventListener("pointerdown", unlock, { once: true, passive: true });
    window.addEventListener("keydown", unlock, { once: true });
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
