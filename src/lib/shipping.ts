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
