/** Định dạng giá kiểu Việt: 17000 → "17.000đ" */
export function vnd(n: number): string {
  return `${Math.round(n).toLocaleString("vi-VN").replace(/,/g, ".")}đ`;
}

/** Chuẩn hoá số điện thoại VN về dạng 0xxxxxxxxx; trả về null nếu không hợp lệ */
export function normalizePhone(input: string): string | null {
  let p = input.replace(/[^\d+]/g, "");
  if (p.startsWith("+84")) p = "0" + p.slice(3);
  else if (p.startsWith("84") && p.length === 11) p = "0" + p.slice(2);
  return /^0\d{9}$/.test(p) ? p : null;
}
