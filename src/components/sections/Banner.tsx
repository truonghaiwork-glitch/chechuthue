"use client";
// Banner đầu trang có chuyển động — "Tưng bừng khai trương Chè Chút".
// Dựng lại từ banner-khai-truong.psd (chủ quán chỉnh tay): mỗi cụm lớp xuất thành ảnh riêng (public/images/banner/kt/),
// đặt đúng toạ độ trên khung 12598×7087.
//   Desktop: khung 16:9 vừa khít vùng dưới header, nền phủ kín (không còn nền mờ).
//   Mobile: xếp dọc — cụm tiêu đề, hàng nút, cụm Bé Chút + mâm chè; ẩn bảng menu (phần Menu ngay bên dưới).
// Quy tắc chuyển động thống nhất:
//   • Phần HÌNH (data-kt="img": Bé Chút, bàn, chén chè, logo, mảnh trang trí, tia sáng) + nút: lắc nhẹ (wiggle) lặp lại.
//   • Phần CHỮ (data-kt="text"): đứng yên. Riêng từng dòng tên món ở bảng menu (data-kt="line") sáng lên khi rê chuột (.kt-line:hover).
//   • Vào cảnh: mọi lớp hiện cùng một kiểu (mờ → rõ, nhích lên nhẹ), so le theo thứ tự đọc.
// Tạm dừng nhịp lắc khi banner ra khỏi màn hình; giảm chuyển động → hiện tĩnh đầy đủ.
import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { scrollToId } from "@/components/providers/SmoothScroll";

type Box = readonly [number, number, number, number]; // x1, y1, x2, y2 trên khung 12598×7087
const CANVAS: Box = [0, 0, 12598, 7087];
const DIR = "/images/banner/kt/";

// Hộp của từng cụm (desktop đặt theo hộp này; mobile xếp dọc theo đúng tỷ lệ hộp)
const CLUSTER = {
  head: [1514, 1145, 6262, 3200] as Box, // ribbon, CHÈ CHÚT, Ẩm thực Chè Huế, địa chỉ
  menu: [1702, 3389, 6275, 6627] as Box, // 4 nhãn dòng + danh sách món
  stage: [7058, 28, 12598, 7087] as Box, // Bé Chút, mâm chè, nhãn món, tia sáng
};

type Layer = { id: string; box: Box; t: "img" | "text" | "line" }; // line = một dòng tên món, sáng khi rê chuột
const HEAD: Layer[] = [
  { id: "ribbon", box: [2104, 1145, 5687, 1650], t: "text" },
  { id: "title", box: [1514, 1528, 6262, 2432], t: "text" },
  { id: "script", box: [2399, 2318, 5363, 2916], t: "text" },
  { id: "line", box: [3007, 2916, 4769, 2923], t: "text" },
  { id: "address", box: [2088, 3024, 5689, 3200], t: "text" },
];
const MENU: Layer[] = [
  { id: "badge-hue", box: [2254, 3389, 3238, 3733], t: "text" },
  { id: "badge-bui", box: [4721, 3389, 5737, 3733], t: "text" },
  { id: "badge-mat", box: [2164, 5017, 3327, 5367], t: "text" },
  { id: "badge-thanh", box: [4564, 5014, 5894, 5370], t: "text" },
  { id: "col-hue-0", box: [1708, 3802, 3584, 3990], t: "line" },
  { id: "col-hue-1", box: [1708, 4042, 3584, 4250], t: "line" },
  { id: "col-hue-2", box: [1708, 4286, 3584, 4478], t: "line" },
  { id: "col-hue-3", box: [1708, 4526, 3584, 4718], t: "line" },
  { id: "col-hue-4", box: [1708, 4770, 3584, 4958], t: "line" },
  { id: "col-bui-0", box: [4184, 3821, 5460, 4009], t: "line" },
  { id: "col-bui-1", box: [4184, 4061, 5460, 4253], t: "line" },
  { id: "col-bui-2", box: [4184, 4305, 5460, 4497], t: "line" },
  { id: "col-bui-3", box: [4184, 4545, 5460, 4721], t: "line" },
  { id: "col-bui-4", box: [4184, 4789, 5460, 4961], t: "line" },
  { id: "col-mat-0", box: [1708, 5409, 3672, 5613], t: "line" },
  { id: "col-mat-1", box: [1708, 5665, 3672, 5853], t: "line" },
  { id: "col-mat-2", box: [1708, 5905, 3672, 6109], t: "line" },
  { id: "col-mat-3", box: [1708, 6145, 3672, 6337], t: "line" },
  { id: "col-mat-4", box: [1708, 6389, 3672, 6581], t: "line" },
  { id: "col-thanh-0", box: [4186, 5409, 6270, 5617], t: "line" },
  { id: "col-thanh-1", box: [4186, 5653, 6270, 5861], t: "line" },
  { id: "col-thanh-2", box: [4186, 5897, 6270, 6073], t: "line" },
  { id: "col-thanh-3", box: [4186, 6141, 6270, 6313], t: "line" },
  { id: "col-thanh-4", box: [4186, 6377, 6270, 6557], t: "line" },
];
// Nhãn dòng trên bảng menu banner → dòng tương ứng trong Menu
const BADGE_LINE: Record<string, { id: string; name: string }> = {
  "badge-hue": { id: "hue", name: "Chút Huế" },
  "badge-bui": { id: "bui", name: "Chút Bùi" },
  "badge-mat": { id: "mat", name: "Chút Mát" },
  "badge-thanh": { id: "thanh", name: "Chút Thanh" },
};
const STAGE: Layer[] = [
  { id: "table", box: [7077, 3308, 12598, 7087], t: "img" },
  { id: "mascot", box: [8405, 879, 12203, 4368], t: "img" },
  { id: "bowls", box: [7637, 3835, 12598, 6720], t: "img" },
  { id: "lbl-hat-sen", box: [7740, 3993, 8745, 4342], t: "text" },
  { id: "lbl-dau-den", box: [9537, 3684, 10615, 4005], t: "text" },
  { id: "lbl-bot-loc-dua", box: [8441, 5091, 9916, 5604], t: "text" },
  { id: "lbl-dau-ngu", box: [10805, 4387, 12420, 4833], t: "text" },
  { id: "shard-r", box: [11462, 3051, 12598, 4109], t: "img" },
  { id: "glow-light", box: [9984, 28, 12035, 1971], t: "img" },
];
const FREE: Layer[] = [
  { id: "chuan-vi", box: [6605, 1021, 9612, 2425], t: "text" },
  { id: "shard-l", box: [0, 203, 710, 1013], t: "img" },
];
// Ảnh xuất ở 25% khung gốc; bàn + chén xuất 50% cho nét
const SCALE: Record<string, number> = { table: 2, bowls: 2 };

const pos = (b: Box, p: Box): React.CSSProperties =>
  ({
    left: `${((b[0] - p[0]) / (p[2] - p[0])) * 100}%`,
    top: `${((b[1] - p[1]) / (p[3] - p[1])) * 100}%`,
    width: `${((b[2] - b[0]) / (p[2] - p[0])) * 100}%`,
    // toạ độ gốc trên khung 12598×7087 — desktop dùng để đặt cụm theo đơn vị --u (xem .kt-stage trong globals.css)
    "--bx": b[0],
    "--by": b[1],
    "--bw": b[2] - b[0],
  }) as React.CSSProperties;
const ratio = (b: Box) => `${b[2] - b[0]} / ${b[3] - b[1]}`;

// Hình cái ly trên tay Bé Chút (% theo khung lớp mascot) — dùng cắt dải sáng quét cho đúng thân ly
const CUP_CLIP = "polygon(55.3% 13.8%, 71.6% 0%, 78.4% 2.9%, 95.8% 43.6%, 88.4% 51.6%, 77.9% 53.9%, 57.9% 21.8%)";

function LayerImg({ l, parent, sizes, priority, edge = "", children }: { l: Layer; parent: Box; sizes: string; priority?: boolean; edge?: string; children?: React.ReactNode }) {
  const k = (SCALE[l.id] ?? 1) / 4;
  const w = Math.round((l.box[2] - l.box[0]) * k);
  const h = Math.max(1, Math.round((l.box[3] - l.box[1]) * k));
  return (
    <div data-kt={l.t} data-id={l.id} className={`absolute ${l.t === "line" ? "kt-line" : ""} ${edge}`} style={{ ...pos(l.box, parent), aspectRatio: ratio(l.box) }}>
      <Image src={`${DIR}${l.id}.webp`} alt="" width={w} height={h} sizes={sizes} priority={priority} draggable={false} className="block size-full select-none" />
      {children}
    </div>
  );
}

export default function Banner() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(el);
      // Vào cảnh: một kiểu chung cho mọi lớp, so le theo thứ tự đọc (tiêu đề → nút → hình → menu)
      const intro = gsap.timeline({ paused: true, defaults: { ease: "power3.out", duration: 0.7 } });
      intro
        .from(q(".kt-backdrop"), { autoAlpha: 0, duration: 0.9, ease: "power1.out" }, 0)
        .from(q(".kt-c-head [data-kt], .kt-free [data-kt]"), { autoAlpha: 0, y: 16, stagger: 0.08 }, 0.1)
        .from(q(".kt-c-stage [data-kt]"), { autoAlpha: 0, y: 16, stagger: 0.06 }, 0.35)
        .from(q(".kt-c-menu [data-kt]"), { autoAlpha: 0, y: 16, stagger: 0.04 }, 0.6);

      // Nhịp lắc nhẹ cho phần hình: mỗi lớp lệch pha, biên độ nhỏ (trừ tia sáng — tia sáng đứng yên ở mép ly)
      const loops = gsap.timeline({ paused: true });
      q('[data-kt="img"]:not([data-id="glow-light"])').forEach((node, i) => {
        const big = node.offsetWidth > 240; // hình lớn lắc ít hơn để không rối mắt
        loops.to(
          node,
          {
            rotation: big ? 1.2 : 3,
            y: big ? -4 : -7,
            duration: gsap.utils.random(1.8, 2.6),
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          },
          i * 0.3,
        );
      });
      // Tia sáng ở mép ly: cố định vị trí, sáng dần rồi dịu lại
      loops.fromTo(
        q('[data-id="glow-light"]'),
        { autoAlpha: 0.35, scale: 0.85 },
        { autoAlpha: 1, scale: 1.08, duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1 },
        0,
      );
      // Dải sáng quét chéo qua thân ly, nghỉ giữa các lần quét
      loops.fromTo(
        q(".kt-sweep"),
        { xPercent: -60, autoAlpha: 1 },
        { xPercent: 420, duration: 1.3, ease: "power2.inOut", repeat: -1, repeatDelay: 2.2 },
        0.8,
      );

      // "Chuẩn vị Cố đô — Chè 20 món đặc trưng": nhịp phồng nhẹ + vệt sáng chạy qua chữ, lặp đều
      loops.to(
        q('[data-id="chuan-vi"]'),
        { scale: 1.045, rotation: -1.2, transformOrigin: "50% 60%", duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: -1 },
        0,
      );
      loops.fromTo(
        q(".kt-text-sweep"),
        { xPercent: -150 },
        { xPercent: 950, duration: 1.5, ease: "power2.inOut", repeat: -1, repeatDelay: 1.6 },
        0.5,
      );

      el.dataset.anim = "ready";
      const start = () => intro.play().then(() => loops.play());
      let mo: MutationObserver | undefined;
      const html = document.documentElement;
      if (html.classList.contains("splash-active")) {
        mo = new MutationObserver(() => {
          if (!html.classList.contains("splash-active")) {
            mo?.disconnect();
            gsap.delayedCall(0.25, start);
          }
        });
        mo.observe(html, { attributes: true, attributeFilter: ["class"] });
      } else start();

      // dừng nhịp lắc khi banner ra khỏi màn hình
      const io = new IntersectionObserver(([e]) => {
        if (intro.isActive() || intro.progress() < 1) return;
        if (e.isIntersecting) loops.play();
        else loops.pause();
      });
      io.observe(el);

      return () => {
        mo?.disconnect();
        io.disconnect();
        delete el.dataset.anim;
      };
    });
    return () => mm.revert();
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollToId(id);
  };

  return (
    <section
      ref={root}
      id="banner"
      aria-labelledby="banner-title"
      className="kt-banner on-dark relative isolate overflow-hidden bg-brown-deep pt-[var(--header-h)] md:h-[100svh]"
    >
      {/* Nội dung chữ của banner cho trình đọc màn hình / SEO (chữ trên banner là ảnh) */}
      <div className="sr-only">
        <h1 id="banner-title">Tưng bừng khai trương Chè Chút — Ẩm thực Chè Huế</h1>
        <p>Chuẩn vị Cố đô, chè 20 món đặc trưng. 75 Võ Nguyên Giáp, An Cựu, Huế · 086 550 7760.</p>
        <p>
          Chút Huế: Chè Đậu Ván, Chè Đậu Ngự, Chè Bột Lọc Heo Quay, Chè Hạt Kê, Chè Bột Lọc Dừa. Chút Bùi: Chè Đậu Đỏ, Chè Đậu Đen, Chè Đậu Xanh, Chè
          Khoai Tía, Chè Khoai Môn. Chút Mát: Chè Bắp Cồn Hến, Chè Nhãn Nhục, Chè Hạt Sen Long Nhãn, Chè Đậu Xanh Đánh, Chè Hạt Sen. Chút Thanh: Chè
          Trái Cây Dầm Đường, Thạch Sương Sáo, Chè Bưởi, Chè Hoa Cau, Chè Chuối.
        </p>
      </div>

      {/* Nền phủ kín cả khung (không còn nền mờ); các cụm lớp nằm trong khung 16:9 ở giữa */}
      <div className="kt-backdrop absolute inset-0 -z-10">
        <Image
          src={`${DIR}backdrop-2560.webp`}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[70%_50%] md:object-center"
        />
        {/* Mép dưới ảnh sẫm dần về Nâu Sô-cô-la để nối liền dải chuyển màu xuống Hero */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-brown-deep" />
      </div>

      <div className="kt-frame relative md:h-full">
        <div className="kt-stage">
          {/* Logo + "Chuẩn vị Cố đô" + mảnh trang trí trái: chỉ desktop */}
          <div className="kt-free absolute inset-0 hidden md:block">
            <div data-kt="img" className="absolute" style={{ ...pos([3568, 302, 4455, 1086], CANVAS), aspectRatio: "887 / 784" }}>
              <Image src="/brand/logo-chinh-am.svg" alt="" width={887} height={784} className="size-full" />
            </div>
            {FREE.map((l) => (
              <LayerImg key={l.id} l={l} parent={CANVAS} sizes="30vw" edge={l.id === "chuan-vi" ? "kt-right" : "kt-left"}>
                {l.id === "chuan-vi" && (
                  // Vệt sáng vàng chạy dọc nét chữ: mặt nạ là chính ảnh chữ nên sáng chỉ nằm trên nét
                  <div aria-hidden className="kt-text-shine" style={{ ["--shine-mask" as string]: `url(${DIR}chuan-vi.webp)` }}>
                    <span className="kt-text-sweep" />
                  </div>
                )}
              </LayerImg>
            ))}
          </div>

          <div className="kt-c-head kt-cluster" style={{ ...pos(CLUSTER.head, CANVAS), aspectRatio: ratio(CLUSTER.head) }}>
            {HEAD.map((l) => (
              <LayerImg key={l.id} l={l} parent={CLUSTER.head} sizes="(max-width: 767px) 92vw, 42vw" priority={l.id === "title"} />
            ))}
          </div>

          <div className="kt-c-menu kt-cluster hidden md:block" style={{ ...pos(CLUSTER.menu, CANVAS), aspectRatio: ratio(CLUSTER.menu) }}>
            {MENU.map((l) => {
              const line = BADGE_LINE[l.id];
              return (
                <LayerImg key={l.id} l={l} parent={CLUSTER.menu} sizes="20vw" edge={line ? "kt-line" : ""}>
                  {line && (
                    // Bấm nhãn dòng → cuộn xuống đúng dòng đó trong Menu (Menu tự bỏ lọc nếu đang ẩn dòng này)
                    <a
                      href={`#dong-${line.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        window.dispatchEvent(new CustomEvent("chut:menu-line", { detail: line.id }));
                      }}
                      aria-label={`Xem ${line.name} trong Menu`}
                      className="absolute -inset-x-[4%] -inset-y-[18%] rounded-[12px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-yellow"
                    />
                  )}
                </LayerImg>
              );
            })}
          </div>

          <div className="kt-c-stage kt-cluster kt-right" style={{ ...pos(CLUSTER.stage, CANVAS), aspectRatio: ratio(CLUSTER.stage) }}>
            {STAGE.map((l) => (
              <LayerImg key={l.id} l={l} parent={CLUSTER.stage} sizes="(max-width: 767px) 100vw, 46vw" priority={l.id === "mascot" || l.id === "bowls"}>
                {l.id === "mascot" && (
                  <div aria-hidden className="kt-cup-shine" style={{ clipPath: CUP_CLIP }}>
                    <span className="kt-sweep" />
                  </div>
                )}
              </LayerImg>
            ))}
          </div>

        </div>
      </div>

      <a
        href="#menu"
        onClick={go("menu")}
        className="kt-scroll absolute bottom-4 left-1/2 z-10 hidden min-h-11 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-cream/95 px-5 font-label text-[15px] font-bold text-brown shadow-[0_4px_0_var(--chut-brown)] ring-2 ring-brown transition-transform duration-300 hover:-translate-y-0.5 md:inline-flex"
      >
        Cuộn xuống xem chè
        <svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5v14M5 12l7 7 7-7" />
        </svg>
      </a>
    </section>
  );
}
