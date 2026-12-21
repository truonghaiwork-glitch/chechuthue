// In đậm thông tin chính trong đoạn văn (giá, giờ mở cửa, số chén/người…) để mắt bắt nhanh khi lướt.
// Chạy trên chữ thường nên vẫn đúng khi chủ quán sửa nội dung trong admin.
// Muốn in đậm thêm chỗ khác thì bọc chữ bằng **…** trong nội dung.
import { Fragment } from "react";

const KEY_INFO = new RegExp(
  [
    String.raw`\*\*[^*]+\*\*`, // **chữ tự đánh dấu**
    String.raw`\d{1,3}(?:\.\d{3})+đ(?:\s\([ML]\))?`, // 17.000đ (M), 189.000đ
    String.raw`\d{1,2}:\d{2}\s?[–-]\s?\d{1,2}:\d{2}`, // 8:00 – 22:00
    String.raw`[Tt]háng \d{1,2}(?:\/\d{4})?`, // Tháng 10/2026
    String.raw`chén thứ \d+`,
    String.raw`\d+(?:[–-]\d+)?\s(?:chén(?: chè Huế| cỡ M)?|người|dấu|món)`, // 14 chén chè Huế, 3–4 người, 5 dấu
  ].join("|"),
  "g"
);

export default function RichText({ text, strongClassName = "font-bold" }: { text: string; strongClassName?: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(KEY_INFO)) {
    const i = m.index ?? 0;
    if (i > last) parts.push(text.slice(last, i));
    const raw = m[0];
    const inner = raw.startsWith("**") ? raw.slice(2, -2) : raw;
    parts.push(
      <strong key={i} className={strongClassName}>
        {inner}
      </strong>
    );
    last = i + raw.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <Fragment>{parts}</Fragment>;
}
