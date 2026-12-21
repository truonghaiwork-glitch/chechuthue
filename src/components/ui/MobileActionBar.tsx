"use client";
// Thanh thao tác nhanh ở đáy màn hình điện thoại (< md): Menu · Đặt Zalo · Gọi · Chỉ đường.
// Benchmark 21/12 (#2): màn đầu trên mobile chưa có nút hành động nào → đặt 4 việc khách cần nhất vào vùng ngón cái.
// Khi giỏ đã có món thì nhường chỗ cho MobileCartBar (cùng vị trí); ẩn khi ngăn giỏ hàng đang mở.
// Nút Zalo ở đây thay cho bong bóng chat trên mobile (ChatBubble chỉ còn hiện ở desktop).
import { cartCount, useCart } from "@/components/cart/store";
import { scrollToId } from "@/components/providers/SmoothScroll";
import { SITE } from "@/data/content";
import { IconBowl, IconChat, IconPhone, IconRoute } from "./Icons";

const item =
  "flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-full text-[13px] font-bold leading-none transition-transform active:scale-95";

export default function MobileActionBar() {
  const state = useCart();
  if (cartCount(state) > 0 || state.open) return null;

  return (
    <nav aria-label="Thao tác nhanh" className="pointer-events-none fixed inset-x-3 bottom-3 z-[74] pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="pointer-events-auto grid grid-cols-4 gap-1 rounded-full border-2 border-brown bg-cream p-1 shadow-[0_5px_0_var(--chut-brown),0_18px_32px_-12px_rgb(43_20_11/0.6)]">
        <a
          href="#menu"
          onClick={(e) => {
            e.preventDefault();
            scrollToId("menu");
          }}
          className={`${item} text-brown hover:bg-paper`}
        >
          <IconBowl size={20} />
          Menu
        </a>
        <a href={SITE.zalo} target="_blank" rel="noopener noreferrer" className={`${item} bg-red-deep text-cream`}>
          <IconChat size={20} />
          Đặt Zalo
        </a>
        <a href={`tel:${SITE.hotlineRaw}`} className={`${item} text-brown hover:bg-paper`} aria-label={`Gọi ${SITE.hotline}`}>
          <IconPhone size={20} />
          Gọi
        </a>
        <a href={SITE.directions} target="_blank" rel="noopener noreferrer" className={`${item} text-brown hover:bg-paper`}>
          <IconRoute size={20} />
          Chỉ đường
        </a>
      </div>
    </nav>
  );
}
