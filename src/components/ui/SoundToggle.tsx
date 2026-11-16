"use client";
import { useEffect, useState } from "react";
import { sound } from "@/lib/sound";
import { IconMute, IconSound } from "./Icons";

/** Nút loa trên header: bật/tắt hiệu ứng âm thanh (nhớ lựa chọn) */
export default function SoundToggle() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    setOn(sound.isOn());
    return sound.subscribe(setOn);
  }, []);
  return (
    <button
      type="button"
      data-sound="off"
      onClick={() => sound.set(!on)}
      aria-pressed={on}
      aria-label={on ? "Tắt âm thanh" : "Bật âm thanh"}
      title={on ? "Tắt âm thanh" : "Bật âm thanh"}
      className="grid size-11 place-items-center rounded-full text-navy transition-colors hover:bg-pink/60 hover:text-red-deep"
    >
      {on ? <IconSound size={22} /> : <IconMute size={22} />}
    </button>
  );
}
