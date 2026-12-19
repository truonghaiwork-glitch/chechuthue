"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/** Lenis smooth scroll, đồng bộ với GSAP ScrollTrigger. Tắt hẳn khi prefers-reduced-motion. */
export default function SmoothScroll() {
  // ScrollTrigger chỉ tự refresh khi đổi kích thước cửa sổ. Trang này còn đổi chiều cao khi lọc menu,
  // tra cứu điểm, font tải xong, phần Câu chuyện chuyển sang chế độ ghim… → refresh khi chiều cao trang đổi.
  useEffect(() => {
    let timer = 0;
    let last = document.body.scrollHeight;
    const refresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        ScrollTrigger.refresh();
        last = document.body.scrollHeight;
      }, 150);
    };
    const ro = new ResizeObserver(() => {
      // bỏ qua thay đổi do chính pin-spacer tạo ra sau refresh để không lặp vô hạn
      if (Math.abs(document.body.scrollHeight - last) > 2) refresh();
    });
    ro.observe(document.body);
    void document.fonts?.ready.then(refresh);
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Trên điện thoại/màn hình cảm ứng: dùng cuộn gốc của hệ điều hành (mượt hơn, không tốn vòng lặp RAF cho Lenis)
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({ lerp: 0.11, smoothWheel: true, anchors: { offset: -64 } });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);
  return null;
}

/** Cuộn mượt tới một phần (dùng Lenis nếu có) */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: -64 });
  else el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
