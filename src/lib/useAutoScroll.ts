"use client";
// Dải ảnh vuốt ngang tự trượt chậm từ phải sang trái, lặp vòng.
// - Danh sách ảnh phải được render 2 lần liên tiếp (bản sau aria-hidden) để lặp không lộ điểm nối.
// - Chạm / kéo / lăn chuột / focus bàn phím → dừng tự trượt, người dùng lướt tay thoải mái;
//   hết thao tác (không còn cuộn) RESUME_MS thì trượt tiếp từ chỗ đang đứng.
// - Chỉ chạy khi dải ảnh đang trong màn hình và tab đang mở; tắt hẳn khi prefers-reduced-motion.
import { useEffect, type RefObject } from "react";

const RESUME_MS = 2200;

export function useAutoScroll(ref: RefObject<HTMLElement | null>, speed = 28 /* px mỗi giây */) {
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let pos = el.scrollLeft;
    let raf = 0;
    let last = 0;
    let paused = false;
    let visible = false;
    let resumeT: ReturnType<typeof setTimeout> | undefined;

    // chu kỳ lặp = khoảng cách từ ảnh đầu tới bản sao của nó (tính cả gap, không tính padding hai mép)
    const half = () => {
      const kids = el.children;
      const n = kids.length / 2;
      return n >= 1 ? (kids[n] as HTMLElement).offsetLeft - (kids[0] as HTMLElement).offsetLeft : el.scrollWidth / 2;
    };
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min(t - last, 64) : 0;
      last = t;
      if (paused || !visible || document.hidden || !el.offsetParent) return;
      pos += (speed * dt) / 1000;
      if (pos >= half()) pos -= half();
      el.scrollLeft = pos;
    };

    const pause = () => {
      paused = true;
      clearTimeout(resumeT);
    };
    const scheduleResume = () => {
      clearTimeout(resumeT);
      resumeT = setTimeout(() => {
        // người dùng có thể đã lướt sang bản sao → quy về bản đầu để vòng lặp liền mạch
        pos = el.scrollLeft % half();
        el.scrollLeft = pos;
        last = 0;
        paused = false;
      }, RESUME_MS);
    };
    // cuộn do người dùng (đà vuốt còn trôi) → dời thời điểm chạy lại
    const onScroll = () => {
      if (paused) scheduleResume();
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node)) scheduleResume();
    };

    el.addEventListener("pointerdown", pause);
    el.addEventListener("touchstart", pause, { passive: true });
    el.addEventListener("wheel", pause, { passive: true });
    el.addEventListener("focusin", pause);
    el.addEventListener("pointerup", scheduleResume);
    el.addEventListener("touchend", scheduleResume);
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("focusout", onFocusOut);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      last = 0;
    });
    io.observe(el);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resumeT);
      io.disconnect();
      el.removeEventListener("pointerdown", pause);
      el.removeEventListener("touchstart", pause);
      el.removeEventListener("wheel", pause);
      el.removeEventListener("focusin", pause);
      el.removeEventListener("pointerup", scheduleResume);
      el.removeEventListener("touchend", scheduleResume);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("focusout", onFocusOut);
    };
  }, [ref, speed]);
}
