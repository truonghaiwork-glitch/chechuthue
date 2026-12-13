"use client";
// Ảnh bấm vào để xem to: dùng <dialog> gốc (tự giữ focus bên trong, Esc để đóng), bấm nền tối hoặc nút ✕ cũng đóng.
// Khi mở: tạm dừng cuộn mượt (Lenis) để cuộn chuột không trôi trang phía sau.
// Trong khung: bấm vào ảnh 1 lần để phóng to đúng chỗ bấm (rê chuột / kéo tay để xem chỗ khác), bấm lần nữa để về ban đầu.
import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

const SCALE = 2.2;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** nội dung hiện trên trang (thường là ảnh nhỏ) — được bọc trong một nút bấm */
  children: ReactNode;
  /** chú thích dưới ảnh to */
  caption?: string;
  className?: string;
};

export default function ImageZoom({ src, alt, width, height, children, caption, className = "" }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState({ x: 0.5, y: 0.5 });
  // kéo bằng tay khi đang phóng to: nhớ điểm bắt đầu để phân biệt "kéo" với "bấm"
  const drag = useRef<{ x: number; y: number; ox: number; oy: number; moved: boolean } | null>(null);

  const at = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height), w: r.width, h: r.height };
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, ox: origin.x, oy: origin.y, moved: false };
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!zoom) return;
    if (e.pointerType === "mouse") {
      // chuột: điểm nhìn đi theo con trỏ
      const p = at(e);
      setOrigin({ x: p.x, y: p.y });
      return;
    }
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.hypot(dx, dy) > 6) d.moved = true;
    const { w, h } = at(e);
    // kéo tay: ảnh chạy theo ngón tay
    setOrigin({ x: clamp(d.ox - dx / w / (SCALE - 1)), y: clamp(d.oy - dy / h / (SCALE - 1)) });
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (d?.moved) return; // vừa kéo xong, không tính là bấm
    if (zoom) setZoom(false);
    else {
      const p = at(e);
      setOrigin({ x: p.x, y: p.y });
      setZoom(true);
    }
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (!zoom) setOrigin({ x: 0.5, y: 0.5 });
    setZoom((z) => !z);
  };

  const open = () => {
    ref.current?.showModal();
    window.__lenis?.stop();
  };
  const close = () => ref.current?.close();

  return (
    <>
      <button type="button" onClick={open} aria-label={`Xem to: ${alt}`} className={`group/zoom relative cursor-zoom-in ${className}`}>
        {children}
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-brown-deep/75 text-cream transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] group-hover/zoom:scale-110"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5M11 8.5v5M8.5 11h5" />
          </svg>
        </span>
      </button>

      <dialog
        ref={ref}
        aria-label={alt}
        className="img-zoom m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 backdrop:bg-brown-deep/80 backdrop:backdrop-blur-sm"
        onClose={() => {
          setZoom(false);
          window.__lenis?.start();
        }}
        onClick={(e) => {
          // bấm ra ngoài ảnh (vào nền) thì đóng
          if (e.target === e.currentTarget) close();
        }}
      >
        <figure className="relative">
          <div
            role="button"
            tabIndex={0}
            aria-pressed={zoom}
            aria-label={zoom ? "Thu nhỏ ảnh về ban đầu" : "Phóng to ảnh"}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={() => (drag.current = null)}
            onKeyDown={onKey}
            className={`overflow-hidden rounded-[18px] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)] select-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-yellow ${zoom ? "cursor-zoom-out touch-none" : "cursor-zoom-in"}`}
          >
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              draggable={false}
              // đang phóng to thì lấy bản ảnh lớn nhất cho nét
              sizes={zoom ? `${width}px` : "(max-width: 640px) 92vw, 560px"}
              className="block h-auto w-[var(--zw)] transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none"
              // rộng tối đa 94vw, nhưng không cao quá 84svh (chừa chỗ cho chú thích)
              style={{
                ["--zw" as string]: `min(94vw, calc(84svh * ${width} / ${height}))`,
                transform: zoom ? `scale(${SCALE})` : "scale(1)",
                transformOrigin: `${origin.x * 100}% ${origin.y * 100}%`,
              }}
            />
          </div>
          <figcaption className="mt-3 text-center">
            {caption && <span className="block font-label text-[16px] font-bold text-cream">{caption}</span>}
            <span className="mt-0.5 block text-[13px] text-cream/70">{zoom ? "Bấm lần nữa để thu nhỏ" : "Bấm vào ảnh để phóng to"}</span>
          </figcaption>
          <button
            type="button"
            onClick={close}
            // mở khung thì focus vào nút đóng (không phải khung ảnh) như trước
            autoFocus
            aria-label="Đóng ảnh"
            className="absolute -top-14 right-0 grid size-11 place-items-center rounded-full bg-cream text-brown shadow-[0_3px_0_var(--chut-brown)] ring-2 ring-brown transition-transform duration-200 active:scale-90 sm:-right-4 sm:-top-4"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </figure>
      </dialog>
    </>
  );
}
