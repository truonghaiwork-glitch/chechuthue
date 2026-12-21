"use client";
// Chip "Đang mở / Đã đóng" tính theo giờ Việt Nam (Asia/Ho_Chi_Minh), không phụ thuộc múi giờ máy khách.
// Render sau khi mount để HTML server và client không lệch nhau (hydration); cập nhật mỗi phút.
import { useEffect, useState } from "react";
import { SITE } from "@/data/content";

const fmt = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;

/** Phút trong ngày theo giờ Việt Nam */
export function vnMinutes(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
}

export function openState(now = new Date()) {
  const m = vnMinutes(now);
  const open = m >= SITE.openMin && m < SITE.closeMin;
  return open
    ? { open, label: "Đang mở", detail: `đóng lúc ${fmt(SITE.closeMin)}` }
    : { open, label: "Đã đóng", detail: `mở lại ${fmt(SITE.openMin)}` };
}

export default function OpenStatus({ tone = "dark", className = "" }: { tone?: "dark" | "light"; className?: string }) {
  const [s, setS] = useState<ReturnType<typeof openState> | null>(null);
  useEffect(() => {
    const tick = () => setS(openState());
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);

  // Giữ chỗ cùng kích thước khi chưa mount để không xô lệch bố cục
  if (!s) return <span className={`inline-block h-8 w-[150px] ${className}`} aria-hidden />;

  const base = tone === "dark" ? "bg-cream/10 text-cream ring-1 ring-cream/20" : "bg-paper text-brown ring-1 ring-brown/15";
  return (
    <span className={`inline-flex min-h-8 items-center gap-2 rounded-full px-3 text-[14px] font-semibold ${base} ${className}`}>
      <span aria-hidden className={`size-2.5 rounded-full ring-2 ${tone === "dark" ? "ring-cream/70" : "ring-cream"} ${s.open ? "bg-green" : "bg-red"}`} />
      <span>
        {s.label} <span className="font-normal opacity-85">· {s.detail}</span>
      </span>
    </span>
  );
}
