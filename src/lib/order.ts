import { z } from "zod";
import { vnd } from "./format";
import { SHIP_ZONES, ZONE_LABEL, type ShipZone } from "./shipping";

export const METHOD_LABEL = { delivery: "Giao tận nơi", pickup: "Đến lấy", dine_in: "Ngồi Chút (ăn tại quán)" } as const;
export type Method = keyof typeof METHOD_LABEL;

export const orderItemSchema = z.object({
  productId: z.string().min(1).max(60),
  size: z.enum(["M", "L"]).nullable(),
  temp: z.enum(["nong", "lanh"]).nullable(),
  qty: z.number().int().min(1).max(99),
});

export const orderSchema = z
  .object({
    name: z.string().trim().min(1, "Cho mình xin tên nha").max(80),
    phone: z.string().trim().regex(/^0\d{9}$/, "Số điện thoại cần 10 số, bắt đầu bằng 0"),
    method: z.enum(["delivery", "pickup", "dine_in"]),
    address: z.string().trim().max(300).optional().default(""),
    zone: z.enum(SHIP_ZONES).nullable().optional(),
    pickupTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).nullable().optional(), // null = càng sớm càng tốt
    note: z.string().trim().max(500).optional().default(""),
    items: z.array(orderItemSchema).min(1, "Giỏ đang trống").max(40),
    website: z.string().max(0).optional(), // honeypot chống bot
  })
  .superRefine((v, ctx) => {
    if (v.method === "delivery") {
      if (!v.address || v.address.length < 5) ctx.addIssue({ code: "custom", path: ["address"], message: "Cho mình xin địa chỉ giao nhé" });
      if (v.zone == null) ctx.addIssue({ code: "custom", path: ["zone"], message: "Chọn khoảng cách để mình tính phí ship nha" });
    }
  });
export type OrderInput = z.infer<typeof orderSchema>;

export type PricedLine = { name: string; size: "M" | "L" | null; temp: "nong" | "lanh" | null; qty: number; unitPrice: number };

export function orderText(o: {
  code: string;
  name: string;
  phone: string;
  method: Method;
  address?: string;
  zone?: ShipZone | null;
  pickupTime?: string | null;
  shipPending?: boolean;
  note?: string;
  lines: PricedLine[];
  subtotal: number;
  shipFee: number;
  total: number;
}): string {
  const rows = o.lines.map((l) => {
    const opt = [l.size && `size ${l.size}`, l.temp && (l.temp === "lanh" ? "lạnh" : "nóng")].filter(Boolean).join(", ");
    return `• ${l.qty} × ${l.name}${opt ? ` (${opt})` : ""} — ${vnd(l.unitPrice * l.qty)}`;
  });
  return [
    `ĐƠN CHÈ CHÚT #${o.code}`,
    `Tên: ${o.name}`,
    `SĐT: ${o.phone}`,
    `Hình thức: ${METHOD_LABEL[o.method]}`,
    o.method === "delivery" ? `Địa chỉ: ${o.address}${o.zone ? ` (cách quán: ${ZONE_LABEL[o.zone].toLowerCase()})` : ""}` : null,
    o.method === "pickup" ? `Giờ lấy: ${o.pickupTime ?? "càng sớm càng tốt"}` : null,
    "",
    ...rows,
    "",
    `Tạm tính: ${vnd(o.subtotal)}`,
    o.method === "delivery" ? `Phí ship: ${o.shipPending ? "nhà Chút báo qua Zalo" : o.shipFee === 0 ? "Freeship" : vnd(o.shipFee)}` : null,
    `Tổng: ${vnd(o.total)}${o.shipPending ? " (chưa gồm ship)" : ""}`,
    "Thanh toán: chuyển khoản QR hoặc tiền mặt khi nhận",
    o.note ? `Ghi chú: ${o.note}` : null,
  ]
    .filter((x) => x !== null)
    .join("\n");
}
