"use client";
// Ảnh bấm vào để xem to: dùng <dialog> gốc (tự giữ focus bên trong, Esc để đóng), bấm nền tối hoặc nút ✕ cũng đóng.
// Khi mở: tạm dừng cuộn mượt (Lenis) để cuộn chuột không trôi trang phía sau.
import Image from "next/image";
import { useRef, type ReactNode } from "react";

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
        onClose={() => window.__lenis?.start()}
        onClick={(e) => {
          // bấm ra ngoài ảnh (vào nền) thì đóng
          if (e.target === e.currentTarget) close();
        }}
      >
        <figure className="relative">
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes="(max-width: 640px) 92vw, 560px"
            className="block h-auto w-[var(--zw)] rounded-[18px] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)]"
            // rộng tối đa 94vw, nhưng không cao quá 84svh (chừa chỗ cho chú thích)
            style={{ ["--zw" as string]: `min(94vw, calc(84svh * ${width} / ${height}))` }}
          />
          {caption && <figcaption className="mt-3 text-center font-label text-[16px] font-bold text-cream">{caption}</figcaption>}
          <button
            type="button"
            onClick={close}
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
