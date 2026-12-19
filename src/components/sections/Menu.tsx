"use client";
// Menu — 4 dòng Chút, mỗi dòng có một Set Chút 79k; lọc theo dòng, nóng/lạnh, Signature; thêm vào giỏ.
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { SET_CUPS, SET_ORIGINAL_PRICE, type Line, type LineId, type Product } from "@/data/menu";
import type { SiteContent } from "@/data/content";
import { vnd } from "@/lib/format";
import { cart, type Size, type Temp } from "@/components/cart/store";
import { IconBowl, IconCheck, IconCold, IconHot, IconPlus, IconStar } from "@/components/ui/Icons";
import ImageZoom from "@/components/ui/ImageZoom";
import LinePosters from "@/components/menu/LinePosters";

// Màu riêng từng dòng (bảng "Pop vỉa hè Huế"): Huế = Đỏ Đậu, Bùi = Vàng (chữ Nâu), Mát = Lá Dứa, Thanh = Men Lam.
// line: màu nền nhãn/bóng · on: chữ trên nền đó · ink: chữ màu dòng trên nền Kem · edge: viền thẻ (Bùi dùng Nâu vì Vàng quá nhạt trên Kem).
const LINE_COLORS: Record<LineId, { line: string; on: string; ink: string; edge: string }> = {
  hue: { line: "var(--chut-red)", on: "var(--chut-cream)", ink: "var(--chut-red-deep)", edge: "var(--chut-red)" },
  bui: { line: "var(--chut-yellow)", on: "var(--chut-brown)", ink: "var(--chut-brown)", edge: "var(--chut-brown)" },
  mat: { line: "var(--chut-green)", on: "var(--chut-cream)", ink: "var(--chut-green)", edge: "var(--chut-green)" },
  thanh: { line: "var(--chut-blue)", on: "var(--chut-cream)", ink: "var(--chut-blue)", edge: "var(--chut-blue)" },
};
// Tỷ lệ khung chữ dòng (viewBox của typo-*.svg) để mask giữ đúng hình
const TYPO_RATIO: Record<LineId, number> = { hue: 646.7 / 156.67, bui: 590.39 / 137.47, mat: 693.09 / 137.47, thanh: 810.69 / 137.47 };
const lineVars = (id: LineId) => {
  const c = LINE_COLORS[id];
  return { "--line": c.line, "--on-line": c.on, "--line-ink": c.ink, "--line-edge": c.edge } as React.CSSProperties;
};

type Filter = { line: LineId | "all"; hot: boolean; cold: boolean; sig: boolean };

function Chip({ active, onClick, children, label, lineId }: { active: boolean; onClick: () => void; children: React.ReactNode; label?: string; lineId?: LineId }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={onClick}
      style={lineId ? lineVars(lineId) : undefined}
      className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold transition-[background-color,color,transform] duration-200 active:scale-95 ${
        active
          ? lineId
            ? "bg-[var(--line)] text-[var(--on-line)] shadow-[inset_0_0_0_2px_var(--chut-brown)]"
            : "bg-brown text-cream"
          : "bg-paper text-brown hover:bg-red/10"
      }`}
    >
      {children}
    </button>
  );
}

function Tags({ p }: { p: Product }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-brown-soft">
      {p.cold && (
        <span title="Có lạnh" className="text-blue">
          <IconCold size={16} />
          <span className="sr-only">Lạnh</span>
        </span>
      )}
      {p.hot && (
        <span title="Có nóng" className="text-red-deep">
          <IconHot size={16} />
          <span className="sr-only">Nóng</span>
        </span>
      )}
      {p.signature && (
        <span className="inline-flex items-center gap-1 rounded-full bg-yellow px-2 py-0.5 font-label text-[14px] font-semibold text-brown-deep">
          <IconStar size={14} /> Best-seller
        </span>
      )}
    </span>
  );
}

function Seg<T extends string>({ value, options, onChange, name }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void; name: string }) {
  return (
    <div role="radiogroup" aria-label={name} className="inline-flex rounded-full bg-paper p-1">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          className={`min-h-11 min-w-11 md:min-h-9 rounded-full px-3 text-sm font-semibold transition-colors ${value === o.v ? "bg-cream text-red-deep shadow-[0_2px_6px_-2px_rgb(43_20_11/0.35)]" : "text-brown/80 hover:text-brown"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function ItemRow({ p }: { p: Product }) {
  const [size, setSize] = useState<Size>("M");
  const [temp, setTemp] = useState<Temp>(p.cold ? "lanh" : "nong");
  const [justAdded, setJustAdded] = useState(false);
  const addTimer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(addTimer.current), []);
  const price = size === "M" ? p.priceM : p.priceL;
  const onAdd = () => {
    cart.addProduct(p, size, temp);
    setJustAdded(true);
    window.clearTimeout(addTimer.current);
    addTimer.current = window.setTimeout(() => setJustAdded(false), 1100);
  };
  return (
    <li className="group grid grid-cols-[84px_minmax(0,1fr)] items-center gap-4 border-b border-brown/15 py-4 max-md:items-start md:py-5 md:grid-cols-[96px_minmax(0,1fr)] md:gap-5">
      <div className="relative aspect-square">
        {p.image ? (
          <Image
            src={p.image}
            alt={`Chén ${p.name}`}
            fill
            sizes="104px"
            className="object-contain transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-translate-y-1 group-hover:rotate-[-4deg] md:drop-shadow-[0_12px_12px_rgb(43_20_11/0.22)]"
          />
        ) : (
          <div className="grid size-full place-items-center rounded-full bg-red/10 text-red-deep" title="Ảnh đang được chụp">
            <IconBowl size={34} />
          </div>
        )}
      </div>
      <div className="min-w-0 md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-6">
        {/* chỉ tên món + nhãn (bỏ câu mô tả cho menu gọn); mobile: căn giữa theo chiều cao ảnh */}
        <div className="min-w-0 max-md:flex max-md:min-h-[84px] max-md:flex-col max-md:justify-center">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h4 className="font-sans text-[19px] font-bold leading-tight text-brown">{p.name}</h4>
          <Tags p={p} />
        </div>
        </div>
        {/* Mobile: hàng nút trải hết bề ngang (lấn sang dưới ảnh 84px + gap 16px) để M/L, nóng/lạnh và nút giá nằm gọn 1 hàng */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 max-md:-ml-[100px] md:mt-0 md:flex-nowrap md:justify-end md:gap-2">
          <Seg name={`Size ${p.name}`} value={size} onChange={setSize} options={[{ v: "M", label: "M" }, { v: "L", label: "L" }]} />
          {p.hot && p.cold && (
            <Seg name={`Nóng hay lạnh — ${p.name}`} value={temp} onChange={setTemp} options={[{ v: "lanh", label: "Lạnh" }, { v: "nong", label: "Nóng" }]} />
          )}
          <button
            type="button"
            onClick={onAdd}
            className={`btn ml-auto !min-h-11 !gap-1.5 !px-3 !text-[16px] transition-colors md:ml-1 md:!px-4 ${justAdded ? "bg-green text-cream shadow-[0_4px_0_var(--chut-brown)]" : "btn-red"}`}
            aria-label={`Thêm ${p.name} size ${size} ${temp === "lanh" ? "lạnh" : "nóng"}, ${vnd(price)}`}
          >
            {justAdded ? (
              <>
                <IconCheck size={16} />
                <span>Đã thêm</span>
              </>
            ) : (
              <>
                <IconPlus size={16} />
                <span className="tabular">{vnd(price)}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </li>
  );
}

function LineBlock({ line, items }: { line: Line; items: Product[] }) {
  const [setAdded, setSetAdded] = useState(false);
  const setTimer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(setTimer.current), []);
  const onAddSet = () => {
    cart.addSet(`met-${line.id}`, line.metName, line.metImage, line.metPrice);
    setSetAdded(true);
    window.clearTimeout(setTimer.current);
    setTimer.current = window.setTimeout(() => setSetAdded(false), 1100);
  };
  return (
    <section id={`dong-${line.id}`} aria-labelledby={`line-${line.id}`} style={lineVars(line.id)} className="grid scroll-mt-[calc(var(--header-h)+6rem)] gap-8 border-t-4 border-[var(--line-edge)] pt-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-14">
      <div className="lg:sticky lg:top-[calc(var(--header-h)+6.25rem)] lg:self-start">
        {/* Chữ dòng là SVG một màu: dùng làm mask để tô theo màu dòng, đặt trên nhãn dán */}
        <h3 id={`line-${line.id}`} className="m-0 inline-flex rounded-[14px] border-2 border-brown bg-[var(--line)] px-4 py-2.5 shadow-[4px_4px_0_var(--chut-brown)]">
          <span className="sr-only">{line.name}</span>
          <span
            aria-hidden
            className="block h-[38px] max-w-full bg-[var(--on-line)] md:h-[46px]"
            style={{
              aspectRatio: TYPO_RATIO[line.id],
              maskImage: `url(/brand/typo-${line.id}.svg)`,
              WebkitMaskImage: `url(/brand/typo-${line.id}.svg)`,
              maskSize: "contain",
              WebkitMaskSize: "contain",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
            }}
          />
        </h3>
        <p className="mt-3 text-balance text-[15px] leading-snug text-brown lg:whitespace-nowrap lg:text-[clamp(14px,1.2vw,17px)]">{line.personality}</p>
        {/* Thẻ Set Chút: viền + bóng cứng theo màu dòng, nhãn "Ăn thử cả dòng" để nổi bật hơn các món lẻ */}
        <div className="relative mt-7 flex items-center gap-4 rounded-[22px] border-2 border-[var(--line-edge)] bg-cream p-3 pr-4 shadow-[6px_6px_0_var(--line)] lg:block lg:p-4">
          <span className="absolute -top-3.5 left-4 z-10 inline-flex items-center gap-1 rounded-full bg-yellow px-3 py-1 font-sans text-[13px] font-bold uppercase tracking-[0.04em] text-brown-deep shadow-[0_6px_14px_-8px_rgb(43_20_11/0.6)]">
            <IconStar size={13} /> Ăn thử cả dòng
          </span>
          {/* bấm vào ảnh set → xem poster to */}
          <ImageZoom
            src={line.metImage}
            alt={`Poster ${line.metName} — 5 chén chè của dòng`}
            width={1100}
            height={1686}
            caption={`${line.metName} · ${vnd(line.metPrice)}`}
            className="block w-24 shrink-0 rounded-[12px] lg:w-full"
          >
            <span className="relative block aspect-[1100/1685] w-full overflow-hidden rounded-[12px]">
              <Image src={line.metImage} alt="" fill sizes="(max-width: 1023px) 96px, 340px" className="object-cover transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover/zoom:scale-[1.04]" />
            </span>
          </ImageZoom>
          <div className="min-w-0 flex-1 lg:mt-4 lg:flex lg:items-center lg:justify-between lg:gap-3">
            <div className="min-w-0">
              <p className="whitespace-nowrap font-sans text-[22px] font-bold leading-tight tracking-[-0.01em] text-[var(--line-ink)]">{line.metName}</p>
              <p className="font-label text-[15px] text-brown-soft">{SET_CUPS} chén cỡ M, đủ cả dòng</p>
              {/* chỉ hiện giá mua lẻ + tiết kiệm khi set thật sự rẻ hơn (tránh "Tiết kiệm -4.000đ" nếu admin nhập giá set cao) */}
              {SET_ORIGINAL_PRICE > line.metPrice && (
                <p className="flex flex-wrap gap-x-2 text-[14px] text-brown-soft">
                  <span className="whitespace-nowrap">
                    Mua lẻ <span className="tabular line-through">{vnd(SET_ORIGINAL_PRICE)}</span>
                  </span>
                  <span className="whitespace-nowrap font-bold text-red-deep">Tiết kiệm {vnd(SET_ORIGINAL_PRICE - line.metPrice)}</span>
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onAddSet}
              className={`btn mt-2 !min-h-11 shrink-0 !px-4 !text-[16px] transition-colors lg:mt-0 ${setAdded ? "bg-green text-cream shadow-[0_4px_0_var(--chut-brown)]" : "btn-red"}`}
              aria-label={`Thêm ${line.metName}, ${vnd(line.metPrice)}`}
            >
              {setAdded ? (
                <>
                  <IconCheck size={16} />
                  <span>Đã thêm</span>
                </>
              ) : (
                <>
                  <IconPlus size={16} />
                  <span className="tabular">{vnd(line.metPrice)}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
      <ul>
        {items.map((p) => (
          <ItemRow key={p.id} p={p} />
        ))}
        {items.length === 0 && <li className="py-6 text-brown-soft">Dòng này chưa có món hợp bộ lọc — thử bỏ bớt một Chút nhé.</li>}
      </ul>
    </section>
  );
}

export default function Menu({ lines, products, content }: { lines: Line[]; products: Product[]; content: SiteContent["menu"] }) {
  const [f, setF] = useState<Filter>({ line: "all", hot: false, cold: false, sig: false });
  const match = useMemo(
    () => (p: Product) => (!f.hot || p.hot) && (!f.cold || p.cold) && (!f.sig || p.signature),
    [f],
  );
  // Nhãn dòng trên Banner bắn sự kiện "chut:menu-line" → bỏ lọc dòng (nếu đang ẩn dòng đó) rồi cuộn tới dòng
  useEffect(() => {
    const onLine = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setF((cur) => (cur.line === "all" || cur.line === id ? cur : { ...cur, line: "all" }));
      // đợi React vẽ lại (nếu vừa bỏ lọc) rồi mới đo vị trí
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const el = document.getElementById(`dong-${id}`);
          if (!el) return;
          const head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 72;
          if (window.__lenis) window.__lenis.scrollTo(el, { offset: -(head + 16) });
          else el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        }),
      );
    };
    window.addEventListener("chut:menu-line", onLine);
    return () => window.removeEventListener("chut:menu-line", onLine);
  }, []);
  // thanh lọc đã dính dưới header chưa (mốc 1px nằm ngay trên thanh đã cuộn qua header)
  const sentinel = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 200), {
      rootMargin: "-73px 0px 0px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const shownLines = f.line === "all" ? lines : lines.filter((l) => l.id === f.line);
  const total = products.filter((p) => (f.line === "all" || p.line === f.line) && match(p)).length;

  return (
    <section id="menu" aria-labelledby="menu-title" className="relative overflow-x-clip bg-cream py-20 md:py-28">
      <div className="relative mx-auto max-w-[1320px] px-4 md:px-8">
        <div className="relative grid items-end gap-6 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h2 id="menu-title" className="title-gilroy whitespace-nowrap text-[clamp(2.4rem,6.4vw,5.2rem)] text-red">
              {content.title}
            </h2>
            <p className="text-justify-body mt-4 max-w-[52ch] whitespace-pre-line text-[17px] leading-relaxed text-brown md:text-lg">{content.body}</p>
          </div>
          <div className="hidden w-[170px] md:block">
          <Image
            src="/images/mascot/chi-sang-trai.webp"
            alt="Bé Chút chỉ tay sang trái, về phía menu"
            width={665}
            height={960}
            sizes="180px"
            className="mascot-shadow h-auto w-full"
          />
          </div>
        </div>

        {/* 4 poster dòng chè xoay 3D — bấm/vuốt để lọc theo dòng (đồng bộ với chip lọc bên dưới) */}
        <div className="mt-10 md:mt-12">
          <LinePosters lines={lines} active={f.line} onPick={(id) => setF((cur) => ({ ...cur, line: id }))} />
        </div>

        {/* Bộ lọc — nền kem mờ luôn sạch sẽ khi dính dưới header, kèm fade mép phải trên mobile */}
        <div ref={sentinel} aria-hidden className="mt-8 h-px" />
        <div
          className={`sticky top-[var(--header-h)] z-30 -mx-4 bg-cream px-4 py-3 transition-shadow duration-300 md:-mx-8 md:bg-cream/95 md:px-8 md:backdrop-blur-md ${
            stuck ? "border-b border-brown/10 shadow-[0_10px_22px_-16px_rgb(43_20_11/0.45)]" : ""
          }`}
        >
          <div className="flex gap-2 overflow-x-auto pr-6 [scrollbar-width:none] max-md:[mask-image:linear-gradient(to_right,#000_88%,transparent_100%)] md:pr-0" role="group" aria-label="Lọc menu">
            <Chip
              active={f.line === "all" && !f.hot && !f.cold && !f.sig}
              onClick={() => setF({ line: "all", hot: false, cold: false, sig: false })}
            >
              Tất cả
            </Chip>
            {lines.map((l) => (
              <Chip key={l.id} lineId={l.id} active={f.line === l.id} onClick={() => setF({ ...f, line: l.id })}>
                {l.name}
              </Chip>
            ))}
            <span className="mx-1 w-px shrink-0 self-stretch bg-brown/20" aria-hidden />
            <Chip active={f.cold} onClick={() => setF({ ...f, cold: !f.cold })} label="Chỉ món có lạnh">
              <IconCold size={16} /> Lạnh
            </Chip>
            <Chip active={f.hot} onClick={() => setF({ ...f, hot: !f.hot })} label="Chỉ món có nóng">
              <IconHot size={16} /> Nóng
            </Chip>
            <Chip active={f.sig} onClick={() => setF({ ...f, sig: !f.sig })} label="Chỉ món Best-seller">
              <IconStar size={16} /> Best-seller
            </Chip>
          </div>
          <p className="sr-only" aria-live="polite">
            Đang hiện {total} món
          </p>
        </div>

        <div className="mt-8 space-y-16">
          {shownLines.map((l) => (
            <LineBlock key={l.id} line={l} items={products.filter((p) => p.line === l.id && match(p))} />
          ))}
        </div>
      </div>
    </section>
  );
}
