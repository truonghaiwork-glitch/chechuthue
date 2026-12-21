"use client";
// Thông báo quyền riêng tư ngắn (benchmark 21/12, #4): web thu số điện thoại ở form đặt chè và ô tra cứu tích điểm.
// Căn cứ Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 và Nghị định 356/2025/NĐ-CP (hiệu lực 01/01/2026, thay Nghị định 13/2023).
// TODO: chủ quán xác nhận nội dung; hỏi Sở Công Thương về thông báo web TMĐT theo Luật 122/2025 (ghi trong README).
// Mở bằng bất kỳ phần tử nào có thuộc tính data-privacy-open (footer, form đặt chè, ô tích điểm).
import { useEffect, useRef } from "react";
import { SITE } from "@/data/content";
import { IconClose } from "./Icons";

export function openPrivacy() {
  window.dispatchEvent(new Event("chechut:privacy"));
}

export default function PrivacyDialog() {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const open = () => {
      const d = ref.current;
      if (d && !d.open) d.showModal();
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.("[data-privacy-open]")) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("chechut:privacy", open);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("chechut:privacy", open);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="privacy-title"
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close(); // bấm ra nền mờ để đóng
      }}
      className="m-auto w-[min(560px,calc(100vw-2rem))] max-h-[min(86svh,720px)] overflow-hidden rounded-[24px] border-2 border-brown bg-cream p-0 text-brown shadow-[6px_6px_0_var(--chut-brown)] backdrop:bg-brown-deep/55"
    >
      <div className="flex items-center justify-between border-b border-brown/12 px-6 py-4">
        <h2 id="privacy-title" className="font-display text-2xl font-extrabold text-red-deep">
          Quyền riêng tư
        </h2>
        <button type="button" onClick={() => ref.current?.close()} aria-label="Đóng" className="grid size-11 place-items-center rounded-full hover:bg-paper">
          <IconClose />
        </button>
      </div>
      <div className="max-h-[calc(min(86svh,720px)-76px)] space-y-4 overflow-y-auto overscroll-contain px-6 py-5 text-[16px] leading-relaxed" data-lenis-prevent>
        <p>Nhà Chút chỉ xin đúng những gì cần để làm chè cho bạn, và không bán hay chia sẻ cho ai.</p>
        <div>
          <h3 className="font-bold">Mình thu gì?</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            <li>Khi đặt chè: tên, số điện thoại, địa chỉ giao (nếu giao tận nơi), món đã chọn và ghi chú.</li>
            <li>Khi tra cứu tích điểm: chỉ số điện thoại, để trả về số chén bạn đã tích.</li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold">Dùng để làm gì?</h3>
          <p className="mt-1">Xác nhận và giao đơn, cộng điểm “Mua 5 chén tặng 1 chén”. Không gửi quảng cáo, không đưa cho bên thứ ba.</p>
        </div>
        <div>
          <h3 className="font-bold">Giữ bao lâu?</h3>
          <p className="mt-1">Đơn hàng giữ tối đa 12 tháng để đối soát. Điểm tích lũy giữ tới khi bạn đổi hết hoặc xin xoá.</p>
        </div>
        <div>
          <h3 className="font-bold">Bạn có quyền gì?</h3>
          <p className="mt-1">
            Xem, sửa, xoá dữ liệu của mình hoặc rút lại đồng ý bất cứ lúc nào: nhắn Zalo{" "}
            <a href={SITE.zalo} target="_blank" rel="noopener noreferrer" className="font-semibold text-red-deep underline underline-offset-4">
              {SITE.hotline}
            </a>
            , nhà Chút xử lý trong vòng 3 ngày.
          </p>
        </div>
        <p className="text-[14px] text-brown-soft">
          Căn cứ Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 và Nghị định 356/2025/NĐ-CP. Cập nhật 21/12/2026.
        </p>
      </div>
    </dialog>
  );
}
