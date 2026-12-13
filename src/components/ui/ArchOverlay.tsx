// Hoạ tiết nét vẽ kiến trúc Huế (Ngọ Môn, lầu góc Hoàng thành) làm overlay mờ.
// Ảnh là mặt nạ alpha → tô bằng currentColor, nên đổi màu chỉ cần class text-*.
type Props = { name: "ngo-mon" | "lau-goc"; className?: string };

export default function ArchOverlay({ name, className = "" }: Props) {
  return <div aria-hidden className={`arch-overlay arch-${name} ${className}`} />;
}
