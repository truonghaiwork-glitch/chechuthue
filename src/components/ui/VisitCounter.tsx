"use client";
// Dòng nhỏ ghi nhận lượt truy cập trang dưới chân trang (đếm 1 lần mỗi phiên trình duyệt).
import { useEffect, useState } from "react";

const SESSION_KEY = "chechut-visit-counted";

export default function VisitCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    let counted = false;
    try {
      counted = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      /* chế độ riêng tư */
    }

    const method = counted ? "GET" : "POST";
    fetch("/api/visits", { method, cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { count?: unknown } | null) => {
        if (!active || !data || typeof data.count !== "number") return;
        setCount(data.count);
        if (!counted) {
          try {
            sessionStorage.setItem(SESSION_KEY, "1");
          } catch {
            /* bỏ qua */
          }
        }
      })
      .catch(() => {
        /* giữ im nếu mất mạng */
      });

    return () => {
      active = false;
    };
  }, []);

  // chưa có số thật (Supabase chưa nối/tạm ngưng → máy chủ trả 0) thì ẩn hẳn, tránh hiện "0" như lỗi
  if (!count) return null;

  return (
    <p className="flex items-center gap-2 whitespace-nowrap text-[14px] text-cream/65">
      <span className="inline-block size-1.5 rounded-full bg-yellow/80" aria-hidden />
      <span>
        Lượt truy cập trang:{" "}
        <strong className="tabular font-semibold text-cream/85">
          {count.toLocaleString("vi-VN")}
        </strong>
      </span>
    </p>
  );
}
