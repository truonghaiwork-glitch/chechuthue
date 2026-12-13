// Dải chuyển màu ở ranh giới hai phần: bắt đầu bằng đúng màu nền phần phía trên rồi tan dần vào phần bên dưới.
// Nằm đè lên đầu phần bên dưới (trong vùng padding), không che nội dung cuối của phần phía trên.
export default function SectionFade({ from }: { from: string }) {
  return <div aria-hidden className="section-fade" style={{ "--fade-from": from } as React.CSSProperties} />;
}
