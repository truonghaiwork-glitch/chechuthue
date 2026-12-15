"use client";
// 4 poster dòng chè xoay 3D như cảnh poster trong TVC: poster của dòng đang chọn ở giữa, to và rõ;
// hai poster bên cạnh nghiêng vào trong, lùi sâu và tối đi; poster thứ tư nằm khuất phía sau.
// - Bấm poster bên cạnh (hoặc vuốt trái/phải) → chọn dòng đó, bộ lọc Menu đổi theo.
// - Khi bộ lọc là "Tất cả": tự xoay mỗi 3.6s lúc khung đang trong màn hình; dừng hẳn khi khách tương tác.
// - Mỗi lần đổi poster có một dải sáng quét qua poster giữa (giống TVC).
// - Giảm chuyển động: không tự xoay, chỉ đổi vị trí tức thì.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Line, LineId } from "@/data/menu";

const AUTO_MS = 3600;

export default function LinePosters({ lines, active, onPick }: { lines: Line[]; active: LineId | "all"; onPick: (id: LineId) => void }) {
  const n = lines.length;
  const [spin, setSpin] = useState(0); // poster đang ở giữa khi bộ lọc là "Tất cả"
  const [touched, setTouched] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const center = active === "all" ? spin : Math.max(0, lines.findIndex((l) => l.id === active));

  // tự xoay khi đang xem "Tất cả", khung trong màn hình, tab đang mở, khách chưa tương tác
  useEffect(() => {
    if (active !== "all" || touched) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = box.current;
    if (!el) return;
    let visible = false;
    let timer = 0;
    const tick = () => {
      if (visible && !document.hidden) setSpin((s) => (s + 1) % n);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    }, { threshold: 0.4 });
    io.observe(el);
    timer = window.setInterval(tick, AUTO_MS);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [active, touched, n]);

  const pick = (i: number) => {
    setTouched(true);
    setSpin(i);
    onPick(lines[i].id);
  };

  // vuốt ngang trên điện thoại
  const startX = useRef<number | null>(null);
  const onDown = (e: React.PointerEvent) => {
    startX.current = e.clientX;
  };
  const onUp = (e: React.PointerEvent) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) < 40) return;
    pick((center + (dx < 0 ? 1 : n - 1)) % n);
  };

  return (
    <div
      ref={box}
      className="line-posters relative mx-auto h-[clamp(300px,62vw,470px)] w-full touch-pan-y select-none [perspective:1400px] md:h-[clamp(380px,34vw,500px)]"
      onPointerDown={onDown}
      onPointerUp={onUp}
      role="group"
      aria-label="Poster 4 dòng chè — chọn để lọc menu"
    >
      {lines.map((l, i) => {
        // khoảng cách vòng tròn tới poster giữa: -1 (trái), 0 (giữa), 1 (phải), 2 (khuất sau)
        let d = (i - center + n) % n;
        if (d > n / 2) d -= n;
        const ad = Math.abs(d);
        const isCenter = d === 0;
        return (
          <button
            key={l.id}
            type="button"
            onClick={() => (isCenter ? onPick(l.id) : pick(i))}
            aria-pressed={active === l.id}
            aria-label={`Poster ${l.name}${isCenter ? "" : " — bấm để xem dòng này"}`}
            tabIndex={ad >= 2 ? -1 : 0}
            className="lp-card absolute left-1/2 top-1/2 aspect-[1100/1686] h-[92%] rounded-[14px] focus-visible:outline-offset-4"
            style={
              {
                "--x": `${d * 72}%`,
                "--z": `${-ad * 220}px`,
                "--ry": `${-d * 32}deg`,
                "--s": isCenter ? 1 : 0.86,
                zIndex: 10 - ad,
                opacity: ad >= 2 ? 0 : 1,
                pointerEvents: ad >= 2 ? "none" : undefined,
              } as React.CSSProperties
            }
          >
            <span className="relative block size-full overflow-hidden rounded-[14px] shadow-[0_30px_50px_-24px_rgb(43_20_11/0.65)]">
              <Image src={l.metImage} alt="" fill sizes="(max-width: 767px) 46vw, 330px" className="object-cover" />
              {/* poster bên cạnh tối đi để poster giữa nổi bật */}
              <span className="lp-dim absolute inset-0 bg-brown-deep" style={{ opacity: isCenter ? 0 : 0.42 }} aria-hidden />
              {isCenter && <span key={`glint-${center}`} className="lp-glint" aria-hidden />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
