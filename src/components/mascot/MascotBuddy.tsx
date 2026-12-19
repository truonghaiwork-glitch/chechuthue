"use client";
// Bé Chút xuyên trang: ló ra ở góc dưới trái, đổi dáng theo phần đang xem và phản ứng khi bạn thêm món (kiêm toast).
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cart, mascot, type Reaction } from "@/components/cart/store";
import { POSES, poseSrc, type Pose } from "./poses";
import { tie } from "@/lib/typo";

// Lời nhắc theo phần chỉ hiện khi chỗ bong bóng đang trống: chồng lên chữ/ảnh/nút/thẻ có nền → ẩn.
// So vùng chữ nhật (không dùng elementsFromPoint vì ảnh mẹt, ảnh nền… đặt pointer-events:none).
const CONTENT = 'h1,h2,h3,h4,h5,p,li,img,video,iframe,canvas,button,a,input,label,blockquote,[class*="bg-"]';
function coversContent(box: HTMLElement) {
  const r = box.getBoundingClientRect();
  if (!r.width) return false;
  const W = innerWidth, H = innerHeight, pad = 6;
  for (const el of document.querySelectorAll<HTMLElement>(`main :is(${CONTENT}), footer :is(${CONTENT})`)) {
    const e = el.getBoundingClientRect();
    if (e.right < r.left - pad || e.left > r.right + pad || e.bottom < r.top - pad || e.top > r.bottom + pad) continue;
    if (!e.width || !e.height || e.width > W * 0.8 || e.height > H * 0.9) continue; // nền phần, khung lớn
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.opacity === "0") continue;
    return true;
  }
  return false;
}

const BY_SECTION: Record<string, { pose: Pose; line: string } | null> = {
  top: null,
  banner: null,
  signature: { pose: "cam-ly-che", line: "Năm chén này là át chủ bài của nhà Chút đó!" },
  "cau-chuyen": null,
  menu: { pose: "chi-len-tren", line: "Chọn đi, chọn đi! Đợi Chút là thèm á." },
  "met-chut": { pose: "chi-len-troi", line: "Một mẹt 14 món, cả hội cùng vui!" },
  "ngoi-chut": { pose: "de-thuong", line: "Ghé quán ngồi Chút với mình nha." },
  "tich-diem": null,
  "dat-che": null,
  "lien-he": null,
};

export default function MascotBuddy() {
  const [section, setSection] = useState("top");
  const [reaction, setReaction] = useState<Reaction | null>(null);
  const [hint, setHint] = useState(false);
  const timer = useRef<number>(0);
  const bubble = useRef<HTMLParagraphElement>(null);
  const [blocked, setBlocked] = useState(true);

  useEffect(() => {
    const ids = Object.keys(BY_SECTION);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setSection(e.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    setHint(true);
    const t = window.setTimeout(() => setHint(false), 3200);
    return () => clearTimeout(t);
  }, [section]);

  useEffect(
    () =>
      mascot.on((r) => {
        setReaction(r);
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setReaction(null), 2600);
      }),
    [],
  );

  const conf = BY_SECTION[section] ?? null;
  const pose: Pose | null = reaction ? (reaction.kind === "ordered" ? "signature" : "ngac-nhien") : conf?.pose ?? null;
  const text = reaction ? (reaction.kind === "added" ? `Ơ! Thêm ${reaction.text} vào giỏ rồi nè!` : reaction.text) : hint ? conf?.line : null;
  const shown = Boolean(pose);
  const isHint = Boolean(text) && !reaction;

  // lời nhắc: kiểm tra chỗ trống lúc hiện và khi cuộn (nội dung trôi vào bên dưới thì ẩn)
  useEffect(() => {
    if (!isHint) return;
    let raf = 0;
    const check = () => {
      raf = 0;
      if (bubble.current) setBlocked(coversContent(bubble.current));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    setBlocked(true);
    raf = requestAnimationFrame(check);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); };
  }, [isHint, text]);

  return (
    <>
      {/* toast cho trình đọc màn hình */}
      <div className="sr-only" role="status" aria-live="polite">
        {reaction?.kind === "added" ? `Đã thêm ${reaction.text} vào giỏ` : reaction?.text ?? ""}
      </div>
      <div
        className={`pointer-events-none fixed bottom-[76px] left-2 z-[70] flex items-end gap-1 transition-[transform,opacity] duration-500 ease-[var(--ease-spring)] md:bottom-0 md:left-6 ${
          shown ? "translate-y-0 opacity-100" : "translate-y-[70%] opacity-0"
        } ${/* mobile: màn hẹp, lời nhắc theo từng phần sẽ che chữ đang đọc → chỉ hiện khi Bé Chút phản ứng (thêm món, đặt đơn) */ !reaction ? "max-md:hidden" : ""}`}
        aria-hidden
      >
        {pose && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Mở giỏ hàng"
            onClick={() => cart.open()}
            className="pointer-events-auto relative h-[118px] w-[84px] md:h-[150px] md:w-[108px]"
          >
            <Image
              key={pose + (reaction?.id ?? "")}
              src={poseSrc(pose)}
              alt=""
              width={POSES[pose].w}
              height={POSES[pose].h}
              sizes="110px"
              className="absolute bottom-0 left-0 h-full w-full animate-[hero-rise_0.45s_var(--ease-spring)_both] object-contain object-bottom mascot-shadow"
            />
          </button>
        )}
        {text && (
          <p
            key={text}
            ref={bubble}
            className={`${
              isHint
                ? `absolute bottom-[calc(100%+6px)] left-2 max-w-[240px] ${blocked ? "invisible" : ""}`
                : "mb-[72px] md:mb-[96px] max-w-[calc(100vw-180px)] md:max-w-[min(300px,calc(100vw-120px))]"
            } w-max text-left animate-[hero-rise_0.4s_var(--ease-out)_both] rounded-[18px] rounded-bl-[4px] bg-brown px-4 py-2.5 font-display text-[15px] font-semibold leading-snug text-cream shadow-[0_12px_24px_-12px_rgb(43_20_11/0.7)]`}
          >
            {reaction?.kind === "added" ? (
              <>
                Ơ! Thêm <span className="whitespace-nowrap">{reaction.text}</span>
                <br />
                <span className="whitespace-nowrap">vào giỏ rồi nè!</span>
              </>
            ) : (
              tie(text)
            )}
          </p>
        )}
      </div>
    </>
  );
}
