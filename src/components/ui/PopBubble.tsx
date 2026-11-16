"use client";
// Bong bóng thoại tròn bật lên khi cuộn tới, sau đó nhún nhẹ.
import { useEffect, useRef, useState } from "react";

export default function PopBubble({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`pop-bubble ${inView ? "is-in" : ""} ${className}`}>
      {children}
    </div>
  );
}
