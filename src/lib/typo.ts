// Chống "mồ côi": nối các chữ cuối đoạn bằng khoảng trắng không ngắt để dòng cuối không còn 1–3 chữ lẻ.
// Gọi ở server (page.tsx) cho nội dung và mô tả món; dùng thêm cho câu thoại của Bé Chút.
const NBSP = "\u00A0";

export function tie(text: string): string {
  // giữ nguyên các dấu xuống dòng chủ động (\n), xử lý từng dòng riêng
  if (text.includes("\n")) return text.split("\n").map(tie).join("\n");
  // không để dòng mới bắt đầu bằng dấu gạch dài "—"
  text = text.replace(/ — /g, `${NBSP}— `);
  const words = text.trim().split(/[ \t]+/);
  if (words.length < 5) return text;
  // ghép 4 chữ cuối nếu đủ ngắn (dòng cuối luôn ≥ 4 chữ), không thì 3, rồi 2 —
  // giới hạn độ dài để cụm ghép vẫn vừa một dòng trên màn hình 375px
  const fits = (k: number, max: number) => words.length >= k + 3 && words.slice(-k).join(" ").length <= max;
  const n = fits(4, 26) ? 4 : fits(3, 22) ? 3 : 2;
  return [...words.slice(0, -n), words.slice(-n).join(NBSP)].join(" ");
}

/** Áp tie() cho mọi chuỗi dài trong một object nội dung (đệ quy) */
export function tieAll<T>(value: T): T {
  if (typeof value === "string") return (value.length > 40 ? tie(value) : value) as T;
  if (Array.isArray(value)) return value.map(tieAll) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, tieAll(v)])) as T;
  }
  return value;
}
