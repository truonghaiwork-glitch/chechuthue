import Image from "next/image";
import { SITE } from "@/data/content";
import PopBubble from "@/components/ui/PopBubble";
import ArchOverlay from "@/components/ui/ArchOverlay";
import { IconClock, IconFacebook, IconInstagram, IconPhone, IconPin } from "@/components/ui/Icons";

export default function Footer() {
  return (
    <footer id="lien-he" aria-labelledby="footer-title" className="relative overflow-hidden bg-cream pt-20 text-brown">
      {/* cùng tông với Hero: nền kem + hoạ tiết sóng đỏ rất nhạt */}
      <div aria-hidden className="arch-hole ngo-mon-top">
        <div className="pattern-layer edges red opacity-[0.08]">
          <i />
        </div>
      </div>
      {/* Ngọ Môn sau hàng thông tin, phần sân trước tan dần trước bản đồ */}
      <ArchOverlay name="ngo-mon" className="inset-x-0 top-0 mx-auto w-[min(100%,1400px)] text-brown opacity-[0.09] [--arch-fade:linear-gradient(to_bottom,#000_45%,transparent_80%)]" />
      <div className="relative mx-auto max-w-[1320px] px-4 md:px-8">
        {/* Hàng trên: thông tin quán (trái) — "Ghé Chút Nhé!" + Bé Chút (phải) */}
        <div className="grid items-end gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <Image src="/brand/logo-chinh-duong.svg" alt="Chè Chút" width={170} height={150} className="h-[110px] w-auto" />
            <address className="mt-8 space-y-4 not-italic text-[17px]">
              <p className="flex gap-3">
                <IconPin className="mt-0.5 shrink-0 text-red-deep" />
                <a href={SITE.mapLink} target="_blank" rel="noopener noreferrer" className="underline decoration-brown/30 hover:decoration-red">
                  <span className="whitespace-nowrap">75 Võ Nguyên Giáp,</span>{" "}
                  <span className="whitespace-nowrap">An Cựu, Thừa Thiên Huế</span>
                </a>
              </p>
              <p className="flex gap-3">
                <IconClock className="mt-0.5 shrink-0 text-red-deep" />
                <span>
                  Mở cửa <span className="tabular">{SITE.hours}</span> mỗi ngày
                </span>
              </p>
              <p className="flex gap-3">
                <IconPhone className="mt-0.5 shrink-0 text-red-deep" />
                <span>
                  Hotline / Zalo:{" "}
                  <a href={`tel:${SITE.hotlineRaw}`} className="tabular -my-2.5 inline-flex min-h-11 items-center font-semibold underline decoration-brown/30 hover:decoration-red">
                    {SITE.hotline}
                  </a>
                </span>
              </p>
            </address>
            <div className="mt-8 flex gap-3">
              <a href={SITE.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook Chè Chút" className="grid size-12 place-items-center rounded-full bg-paper text-brown transition-colors hover:bg-red-deep hover:text-cream">
                <IconFacebook />
              </a>
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram Chè Chút" className="grid size-12 place-items-center rounded-full bg-paper text-brown transition-colors hover:bg-red-deep hover:text-cream">
                <IconInstagram />
              </a>
              <a href={SITE.zalo} target="_blank" rel="noopener noreferrer" aria-label="Nhắn Zalo Chè Chút" className="grid h-12 place-items-center rounded-full bg-paper px-5 font-bold text-brown transition-colors hover:bg-red-deep hover:text-cream">
                Zalo
              </a>
            </div>
          </div>

          <div className="flex items-end justify-start gap-2 md:justify-end">
            <PopBubble className="mb-[150px] md:mb-[190px]">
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
              className="fade-foot h-[230px] w-auto md:h-[280px]"
            />
            </span>
          </div>
        </div>

        {/* Bản đồ */}
        <div className="mt-12 overflow-hidden rounded-[22px] bg-paper shadow-[0_24px_50px_-30px_rgb(43_20_11/0.45)] ring-1 ring-brown/10">
          <iframe
            title="Bản đồ Chè Chút — 75 Võ Nguyên Giáp, An Cựu, Huế"
            src={SITE.mapEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block h-[320px] w-full border-0 md:h-[380px]"
          />
        </div>
      </div>
      <div className="relative mx-auto mt-14 flex max-w-[1320px] flex-wrap items-center justify-between gap-3 border-t border-brown/15 px-4 py-6 text-[15px] text-brown-soft md:px-8">
        <p>
          <span className="whitespace-nowrap">© 2026 Chè Chút</span> · <span className="whitespace-nowrap">{SITE.handle}</span> ·{" "}
          <span className="whitespace-nowrap">Ẩm thực Chè Huế</span>
        </p>
      </div>
    </footer>
  );
}
