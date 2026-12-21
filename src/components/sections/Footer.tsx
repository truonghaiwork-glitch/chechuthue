import Image from "next/image";
import { SITE } from "@/data/content";
import PopBubble from "@/components/ui/PopBubble";
import ArchOverlay from "@/components/ui/ArchOverlay";
import VisitCounter from "@/components/ui/VisitCounter";
import OpenStatus from "@/components/ui/OpenStatus";
import { IconClock, IconFacebook, IconInstagram, IconPhone, IconPin, IconRoute, IconTikTok } from "@/components/ui/Icons";

export default function Footer() {
  return (
    <footer id="lien-he" aria-labelledby="footer-title" className="on-dark relative overflow-hidden bg-brown-deep pt-20 text-cream">
      {/* tông tối Nâu Sô-cô-la (như banner, Signature); không hoạ tiết sóng — chỉ nét Ngọ Môn để khối thoáng */}
      {/* Ngọ Môn sau hàng thông tin, phần sân trước tan dần trước bản đồ */}
      <ArchOverlay name="ngo-mon" className="inset-x-0 top-0 mx-auto w-[min(100%,1400px)] text-cream opacity-[0.07] [--arch-fade:linear-gradient(to_bottom,#000_45%,transparent_80%)]" />
      <div className="relative mx-auto max-w-[1320px] px-4 md:px-8">
        {/* Hàng trên: thông tin quán (trái) — "Ghé Chút Nhé!" + Bé Chút (phải) */}
        <div className="grid items-end gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <Image src="/brand/logo-chinh-am.svg" alt="Chè Chút" width={170} height={150} className="h-[112px] w-auto" />
            <address className="mt-8 space-y-4 not-italic text-[17px] text-cream/90">
              <p className="flex gap-3">
                <IconPin className="mt-0.5 shrink-0 text-yellow" />
                <a href={SITE.mapLink} target="_blank" rel="noopener noreferrer" className="underline decoration-cream/35 underline-offset-4 hover:decoration-yellow">
                  <span className="whitespace-nowrap">{SITE.street},</span>{" "}
                  <span className="whitespace-nowrap">
                    {SITE.ward}, {SITE.city}
                  </span>
                </a>
              </p>
              <p className="flex gap-3">
                <IconClock className="mt-0.5 shrink-0 text-yellow" />
                <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span>
                    Mở cửa <strong className="tabular font-bold text-cream">{SITE.hours}</strong> mỗi ngày
                  </span>
                  <OpenStatus className="-my-1" />
                </span>
              </p>
              <p className="flex gap-3">
                <IconPhone className="mt-0.5 shrink-0 text-yellow" />
                <span>
                  Hotline / Zalo:{" "}
                  <a href={`tel:${SITE.hotlineRaw}`} className="tabular -my-2.5 inline-flex min-h-11 items-center font-bold text-cream underline decoration-cream/35 underline-offset-4 hover:decoration-yellow">
                    {SITE.hotline}
                  </a>
                </span>
              </p>
            </address>
            <a
              href={SITE.directions}
              target="_blank"
              rel="noopener noreferrer"
              className="btn mt-7 !min-h-12 bg-yellow text-brown shadow-[0_4px_0_var(--chut-red-deep)] hover:bg-cream"
            >
              <IconRoute size={20} /> Chỉ đường tới quán
            </a>
            {/* Thứ tự theo mức dùng của Gen Z Việt Nam: TikTok · Facebook · Zalo · Instagram */}
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={SITE.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok Chè Chút" className="grid size-12 place-items-center rounded-full bg-cream/10 text-cream ring-1 ring-cream/15 transition-colors hover:bg-yellow hover:text-brown">
                <IconTikTok />
              </a>
              <a href={SITE.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook Chè Chút" className="grid size-12 place-items-center rounded-full bg-cream/10 text-cream ring-1 ring-cream/15 transition-colors hover:bg-yellow hover:text-brown">
                <IconFacebook />
              </a>
              <a href={SITE.zalo} target="_blank" rel="noopener noreferrer" aria-label="Nhắn Zalo Chè Chút" className="grid h-12 place-items-center rounded-full bg-cream/10 px-5 font-bold text-cream ring-1 ring-cream/15 transition-colors hover:bg-yellow hover:text-brown">
                Zalo
              </a>
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram Chè Chút" className="grid size-12 place-items-center rounded-full bg-cream/10 text-cream ring-1 ring-cream/15 transition-colors hover:bg-yellow hover:text-brown">
                <IconInstagram />
              </a>
            </div>
          </div>

          <div className="flex items-end justify-start gap-2 md:justify-end">
            <PopBubble className="mb-[152px] md:mb-[192px]">
              <h2
                id="footer-title"
                className="relative whitespace-nowrap rounded-full rounded-br-[10px] bg-red px-7 py-4 font-display text-[clamp(1.6rem,3.4vw,2.6rem)] font-extrabold leading-none text-cream shadow-[0_18px_36px_-16px_rgb(168_57_31/0.6)] md:px-9 md:py-5"
              >
                Ghé Chút Nhé!
              </h2>
            </PopBubble>
            <span className="mascot-shadow block shrink-0">
            <Image
              src="/images/mascot/signature.webp"
              alt="Bé Chút giơ tay chào — dáng signature"
              width={407}
              height={960}
              sizes="140px"
              className="fade-foot h-[232px] w-auto md:h-[280px]"
            />
            </span>
          </div>
        </div>

        {/* Bản đồ */}
        <div className="mt-12 overflow-hidden rounded-[22px] bg-brown shadow-[0_24px_50px_-30px_rgb(0_0_0/0.7)] ring-1 ring-cream/10">
          <iframe
            title="Bản đồ Chè Chút — 75 Võ Nguyên Giáp, An Cựu, Huế"
            src={SITE.mapEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-[320px] w-full border-0 md:h-[380px]"
          />
        </div>
      </div>
      <div className="relative mx-auto mt-14 flex max-w-[1320px] flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-cream/15 px-4 pb-24 pt-6 text-[15px] text-cream/70 md:px-8 md:pb-24">
        <p>
          <span className="whitespace-nowrap">© 2026 Chè Chút</span> · <span className="whitespace-nowrap">{SITE.handle}</span> ·{" "}
          <span className="whitespace-nowrap">Ẩm thực Chè Huế</span>
        </p>
        <div className="flex items-center gap-4">
          <button type="button" data-privacy-open className="-my-2 min-h-11 underline decoration-cream/35 underline-offset-4 hover:text-cream hover:decoration-yellow">
            Quyền riêng tư
          </button>
          <VisitCounter />
        </div>
      </div>
    </footer>
  );
}
