"use client";
// Tích điểm — "Mua 5 chén tặng 1 chén". Tra cứu theo SĐT: chỉ trả số chén đã tích / còn thiếu.
import Image from "next/image";
import { useState } from "react";
import type { SiteContent } from "@/data/content";
import { normalizePhone } from "@/lib/format";
import { IconBowl, IconCheck, IconGift } from "@/components/ui/Icons";
import ArchOverlay from "@/components/ui/ArchOverlay";
import RichText from "@/components/ui/RichText";

const GOAL = 5;
type Result = { cups: number; need: number; demo?: boolean };

export default function Loyalty({ content }: { content: SiteContent["loyalty"] }) {
  const [phone, setPhone] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const filled = result ? Math.min(result.cups, GOAL) : 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = normalizePhone(phone);
    if (!p) {
      setError("Số điện thoại chưa đúng — nhập 10 số, bắt đầu bằng 0 nha.");
      setState("error");
      return;
    }
    setState("loading");
    setError("");
    try {
      const res = await fetch("/api/loyalty/lookup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: p }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Có lỗi rồi");
      setResult(data);
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Mạng đang chập chờn, thử lại sau Chút nhé.");
      setState("error");
    }
  };

  return (
    <section id="tich-diem" aria-labelledby="loyalty-title" className="relative overflow-hidden bg-cream py-20 text-brown md:py-28">
      <div aria-hidden className="arch-hole lau-goc-tr">
        <div className="pattern-layer edges red opacity-[0.08]">
          <i />
        </div>
      </div>
      {/* lầu góc Hoàng thành: mái nhô sau thẻ tích điểm, chân tường tan dần */}
      <ArchOverlay name="lau-goc" className="right-0 top-[4%] w-[min(80vw,640px)] text-brown opacity-[0.1] lg:opacity-[0.16] [--arch-fade:radial-gradient(120%_95%_at_100%_20%,#000_45%,transparent_88%)]" />
      <div className="relative mx-auto grid max-w-[1320px] grid-cols-[minmax(0,1fr)] items-center gap-12 px-4 md:px-8 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 id="loyalty-title" className="text-balance font-display text-[clamp(2.2rem,4.4vw,3.4rem)] font-extrabold leading-[0.95] text-red lg:whitespace-nowrap">
            {content.title}
          </h2>
          <p className="text-justify-body mt-4 max-w-[44ch] text-[17px] leading-relaxed text-brown md:text-lg"><RichText text={content.body} /></p>

          <form onSubmit={submit} className="mt-8 max-w-[480px]" noValidate>
            <label htmlFor="loyalty-phone" className="font-label text-[16px] font-semibold text-brown">
              Số điện thoại tích điểm
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="loyalty-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0865 507 760"
                spellCheck={false}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                aria-invalid={state === "error"}
                aria-describedby="loyalty-msg loyalty-privacy"
                className="tabular min-h-12 min-w-0 flex-1 rounded-card-sm border-2 border-brown/25 bg-cream px-4 text-[17px] text-brown placeholder:text-brown-soft focus:border-red"
              />
              <button type="submit" className="btn btn-red" disabled={state === "loading"}>
                {state === "loading" ? "Đợi Chút…" : "Tra cứu"}
              </button>
            </div>
            <p id="loyalty-privacy" className="mt-2 text-[14px] text-brown-soft">
              Chỉ dùng số này để tra điểm, không lưu thêm gì ·{" "}
              <button type="button" data-privacy-open className="-my-3 inline-flex min-h-11 items-center font-semibold text-red-deep underline underline-offset-4">
                Quyền riêng tư
              </button>
            </p>
            <p id="loyalty-msg" aria-live="polite" className="mt-1 min-h-6 text-[16px]">
              {state === "error" && <span className="text-red-deep">{error}</span>}
              {state === "done" && result && (
                <span className="text-brown">
                  {result.need === 0 ? (
                    <strong>Bạn đã đủ {GOAL} chén — chén tiếp theo nhà Chút mời, báo nhân viên khi ghé quán nhé</strong>
                  ) : (
                    <>
                      Bạn đã tích <strong className="tabular">{result.cups}</strong> chén, còn <strong className="tabular">{result.need}</strong> chén nữa là được tặng 1 chén
                    </>
                  )}
                  {result.demo && <span className="block text-[14px] text-brown-soft">(Dữ liệu minh hoạ — chưa nối Supabase)</span>}
                </span>
              )}
            </p>
            {state === "done" && result && (
            <ol className="mt-4 grid max-w-[360px] grid-cols-6 gap-2" aria-label={`Đã tích ${filled} trên ${GOAL} chén`}>
              {Array.from({ length: GOAL + 1 }, (_, i) => {
                const gift = i === GOAL;
                const on = !gift && i < filled;
                return (
                  <li
                    key={i}
                    className={`grid aspect-square place-items-center rounded-full border-2 transition-[background-color,transform] duration-500 ease-[var(--ease-spring)] ${
                      gift ? "border-yellow bg-yellow text-brown-deep" : on ? "scale-100 border-brown bg-red-deep text-cream" : "scale-95 border-dashed border-brown/30 text-brown/50"
                    }`}
                    style={{ transitionDelay: `${i * 70}ms` }}
                  >
                    {gift ? <IconGift size={20} /> : on ? <IconCheck size={20} /> : <IconBowl size={16} />}
                  </li>
                );
              })}
            </ol>
            )}
          </form>
        </div>

        {/* Thẻ tích điểm (mockup của quán) */}
        <div className="relative mx-auto w-full max-w-[560px]">
          {/* Mockup 2 mặt thẻ: xếp chồng, nghiêng; rê chuột thì xoè ra */}
          <div className="group relative aspect-[1.08/1] w-full [perspective:1400px]">
            <div className="absolute bottom-[6%] left-0 w-[80%] -rotate-[9deg] transition-transform duration-700 ease-[var(--ease-out)] group-hover:-translate-x-3 group-hover:translate-y-2 group-hover:-rotate-[13deg] [transform-style:preserve-3d]">
              <div className="overflow-hidden rounded-[18px] shadow-[0_30px_50px_-24px_rgb(43_20_11/0.55),0_6px_14px_-6px_rgb(43_20_11/0.3)] [transform:rotateX(10deg)_rotateY(8deg)]">
                <Image src="/images/loyalty/the-mat-sau.webp" alt="Mặt sau thẻ tích điểm: 5 ô dấu và ô FREE — mua 5 chén chè Chút, chén thứ 6 hoàn toàn miễn phí" width={1063} height={638} sizes="(max-width: 1023px) 74vw, 450px" className="block h-auto w-full" />
              </div>
            </div>
            <div className="absolute right-0 top-[4%] w-[80%] rotate-[7deg] transition-transform duration-700 ease-[var(--ease-out)] group-hover:translate-x-3 group-hover:-translate-y-2 group-hover:rotate-[11deg] [transform-style:preserve-3d]">
              <div className="overflow-hidden rounded-[18px] shadow-[0_34px_56px_-24px_rgb(43_20_11/0.55),0_6px_14px_-6px_rgb(43_20_11/0.3)] [transform:rotateX(8deg)_rotateY(-10deg)]">
                <Image src="/images/loyalty/the-mat-truoc.webp" alt="Mặt trước thẻ tích điểm Chè Chút" width={1063} height={638} sizes="(max-width: 1023px) 74vw, 450px" className="block h-auto w-full" />
              </div>
            </div>
          </div>
          <span className="mascot-shadow absolute -left-28 bottom-0 hidden w-[112px] -rotate-6 lg:block">
          <Image
            src="/images/mascot/gong-co.webp"
            alt="Bé Chút gồng cơ bắp khoe thẻ tích điểm"
            width={471}
            height={960}
            sizes="150px"
            className="fade-foot h-auto w-full"
          />
          </span>
        </div>
      </div>
    </section>
  );
}
