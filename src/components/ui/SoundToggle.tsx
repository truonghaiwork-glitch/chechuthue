"use client";
// Nút loa trên header: bật/tắt cả nhạc nền lẫn hiệu ứng âm thanh (nhớ lựa chọn).
// Nếu trình duyệt mobile vừa chặn tự phát lúc mở trang (blocked = true), bấm 1 chạm sẽ kích hoạt phát nhạc ngay thay vì tắt loa.
import { useEffect, useState } from "react";
import { BGM_BLOCKED_EVENT, BGM_START_EVENT, sound } from "@/lib/sound";
import { IconMute, IconSound } from "./Icons";

export default function SoundToggle() {
  const [on, setOn] = useState(true);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    setOn(sound.isOn());
    const unsub = sound.subscribe(setOn);
    const onBlocked = (e: Event) => setBlocked(Boolean((e as CustomEvent<boolean>).detail));
    window.addEventListener(BGM_BLOCKED_EVENT, onBlocked);
    return () => {
      unsub();
      window.removeEventListener(BGM_BLOCKED_EVENT, onBlocked);
    };
  }, []);

  const active = on && !blocked;

  const toggle = () => {
    sound.unlock();
    if (on && blocked) {
      window.dispatchEvent(new Event(BGM_START_EVENT));
      return;
    }
    sound.set(!on);
  };

  return (
    <button
      type="button"
      data-sound="off"
      onClick={toggle}
      aria-pressed={active}
      aria-label={active ? "Tắt âm thanh" : "Bật âm thanh"}
      title={blocked && on ? "Chạm để bật nhạc nền" : active ? "Tắt âm thanh" : "Bật âm thanh"}
      className="relative grid size-11 place-items-center rounded-full text-cream transition-colors hover:bg-cream/10 hover:text-yellow"
    >
      {active ? <IconSound size={22} /> : <IconMute size={22} />}
      {blocked && on && (
        <span aria-hidden className="pointer-events-none absolute right-2 top-2 flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-yellow opacity-80 motion-reduce:animate-none" />
          <span className="relative inline-flex size-2.5 rounded-full bg-yellow ring-1 ring-brown-deep" />
        </span>
      )}
    </button>
  );
}
