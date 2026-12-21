export const FREESHIP_KM = 5;
export const MAX_KM = 15;
export const SHIP_FEE = 30000;

export type ShipQuote = { ok: true; fee: number; label: string } | { ok: false; label: string };

/** Phí ship: < 5 km freeship; 5–15 km 30.000đ; > 15 km không giao */
export function quoteShipping(km: number | null | undefined): ShipQuote {
  if (km == null || Number.isNaN(km) || km < 0) return { ok: false, label: "Nhập khoảng cách để mình tính phí ship nha" };
  if (km < FREESHIP_KM) return { ok: true, fee: 0, label: "Freeship — gần xịt luôn!" };
  if (km <= MAX_KM) return { ok: true, fee: SHIP_FEE, label: "Phí ship 30.000đ" };
  return {
    ok: false,
    label: "Xa quá Chút rồi (trên 15 km), mình chưa giao tới được. Bạn thử đặt qua Grab/ShopeeFood hoặc ghé quán nhé!",
  };
}

// Benchmark 21/12 (#5): khách không cần tự gõ số km — chọn một trong 3 mức.
// "Không chắc": vẫn nhận đơn, phí ship (0đ hoặc 30.000đ) nhà Chút báo lại qua Zalo; trên 15 km thì báo không giao được.
export const SHIP_ZONES = ["near", "mid", "unsure"] as const;
export type ShipZone = (typeof SHIP_ZONES)[number];
export const ZONE_LABEL: Record<ShipZone, string> = { near: "Dưới 5 km", mid: "5 – 15 km", unsure: "Không chắc" };
export const ZONE_NOTE: Record<ShipZone, string> = { near: "Freeship", mid: "30.000đ", unsure: "Báo phí qua Zalo" };

export type ZoneQuote = { ok: true; fee: number; pending: boolean; label: string } | { ok: false; label: string };

export function quoteZone(zone: ShipZone | null | undefined): ZoneQuote {
  if (zone === "near") return { ok: true, fee: 0, pending: false, label: "Freeship — gần xịt luôn!" };
  if (zone === "mid") return { ok: true, fee: SHIP_FEE, pending: false, label: "Phí ship 30.000đ" };
  if (zone === "unsure")
    return { ok: true, fee: 0, pending: true, label: "Không sao! Nhà Chút xem địa chỉ rồi báo phí ship (0đ hoặc 30.000đ) qua Zalo. Trên 15 km thì tiếc là chưa giao được." };
  return { ok: false, label: "Chọn khoảng cách để mình tính phí ship nha" };
}

/** Các mốc giờ lấy (mỗi 15 phút) còn lại trong hôm nay, tính theo phút giờ Việt Nam; sớm nhất là 15 phút nữa. */
export function pickupSlots(nowMin: number, openMin: number, closeMin: number): string[] {
  const start = Math.max(openMin + 15, Math.ceil((nowMin + 15) / 15) * 15);
  const out: string[] = [];
  for (let m = start; m <= closeMin - 15; m += 15) out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  return out;
}
