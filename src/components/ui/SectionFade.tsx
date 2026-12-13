// Dải chuyển màu ở ranh giới hai phần. Dải nằm vắt qua ranh giới (mặc định nửa trên, nửa dưới):
// màu phần trên → màu trung gian → màu phần dưới, độ đậm theo đường cong mềm nên không thấy mép.
// `above` = tỉ lệ dải nằm phía trên ranh giới (0 khi phần trên có nút/chữ sát mép dưới, ví dụ Banner).
export default function SectionFade({ from, to, above = 0.5 }: { from: string; to: string; above?: number }) {
  return (
    <div
      aria-hidden
      className="section-fade"
      data-below={above === 0 ? "" : undefined}
      style={{ "--fade-from": from, "--fade-to": to, "--fade-above": above } as React.CSSProperties}
    />
  );
}
