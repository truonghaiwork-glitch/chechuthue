"use client";
// Thanh xem giỏ hàng nổi ở đáy màn hình điện thoại (chỉ hiện trên < md khi giỏ đã có món và ngăn giỏ đang đóng).
// Đặt trong vùng ngón cái dưới ChatBubble (bottom-[96px]) để khách mobile chốt đơn 1 chạm mà không cần với lên header.
import { cart, cartCount, cartSubtotal, useCart } from "./store";
import { vnd } from "@/lib/format";
import { IconBag } from "@/components/ui/Icons";

export default function MobileCartBar() {
  const state = useCart();
  const count = cartCount(state);
  const subtotal = cartSubtotal(state);
  if (count === 0 || state.open) return null;

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[74] md:hidden">
      <button
        type="button"
        onClick={() => cart.open()}
        className="pointer-events-auto flex min-h-[54px] w-full items-center justify-between gap-3 rounded-full border-2 border-brown bg-yellow px-4 py-2 text-brown shadow-[0_6px_0_var(--chut-brown),0_18px_32px_-12px_rgb(43_20_11/0.65)] transition-transform active:translate-y-[2px] active:scale-[0.99]"
      >
        <span className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-full bg-brown text-yellow">
            <IconBag size={17} />
          </span>
          <span className="text-left leading-tight">
            <span className="block text-[15px] font-extrabold">Xem giỏ hàng</span>
            <span className="tabular block text-[12px] font-semibold text-brown-soft">{count} món đã chọn</span>
          </span>
        </span>
        <span className="tabular rounded-full bg-red-deep px-3.5 py-1.5 font-display text-[15px] font-extrabold text-cream">
          {vnd(subtotal)} →
        </span>
      </button>
    </div>
  );
}
