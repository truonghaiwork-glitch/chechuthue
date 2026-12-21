"use client";
// Giỏ hàng + form đặt món. LUỒNG GIẢ LẬP: bấm "Đặt" → lưu đơn (Supabase nếu có) → sao chép nội dung đơn
// vào clipboard → mở https://zalo.me/0865507760 (Zalo không hỗ trợ điền sẵn tin nhắn).
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cart, cartCount, cartSubtotal, mascot, useCart, type CartItem } from "./store";
import { vnd, normalizePhone } from "@/lib/format";
import { SHIP_ZONES, ZONE_LABEL, ZONE_NOTE, pickupSlots, quoteZone, type ShipZone } from "@/lib/shipping";
import { vnMinutes } from "@/components/ui/OpenStatus";
import { METHOD_LABEL, type Method } from "@/lib/order";
import { SITE } from "@/data/content";
import { sound } from "@/lib/sound";
import { scrollToId } from "@/components/providers/SmoothScroll";
import { IconBowl, IconCheck, IconClose, IconGift, IconMinus, IconPlus } from "@/components/ui/Icons";

type Step = "cart" | "form" | "done";

function Line({ it }: { it: CartItem }) {
  const editable = it.size !== null;
  return (
    <li className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 border-b border-brown/12 py-4">
      <div className="relative size-16 overflow-hidden rounded-[12px] bg-paper">
        {it.image ? <Image src={it.image} alt="" fill sizes="64px" className={it.size ? "object-contain p-1" : "object-cover"} /> : <IconBowl className="m-auto mt-5 text-red-deep" />}
      </div>
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="font-sans text-[17px] font-bold leading-tight text-brown">{it.name}</p>
          <p className="tabular shrink-0 font-semibold text-brown">{vnd(it.unitPrice * it.qty)}</p>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {editable && (
            <div className="inline-flex rounded-full bg-paper p-0.5" role="radiogroup" aria-label={`Size ${it.name}`}>
              {(["M", "L"] as const).map((s) => (
                <button key={s} type="button" role="radio" aria-checked={it.size === s} onClick={() => cart.update(it.key, { size: s })} className={`min-h-11 min-w-11 md:min-h-9 md:min-w-10 rounded-full px-2 text-sm font-semibold ${it.size === s ? "bg-cream text-red-deep shadow-sm" : "text-brown/75 hover:text-brown"}`}>
                  {s}
                </button>
              ))}
            </div>
          )}
          {editable && it.canHot && it.canCold && (
            <div className="inline-flex rounded-full bg-paper p-0.5" role="radiogroup" aria-label={`Nóng hay lạnh — ${it.name}`}>
              {(["lanh", "nong"] as const).map((t) => (
                <button key={t} type="button" role="radio" aria-checked={it.temp === t} onClick={() => cart.update(it.key, { temp: t })} className={`min-h-11 md:min-h-9 rounded-full px-3 text-sm font-semibold ${it.temp === t ? "bg-cream text-red-deep shadow-sm" : "text-brown/75 hover:text-brown"}`}>
                  {t === "lanh" ? "Lạnh" : "Nóng"}
                </button>
              ))}
            </div>
          )}
          {editable && !(it.canHot && it.canCold) && <span className="font-label text-[14px] text-brown-soft">{it.temp === "lanh" ? "Lạnh" : "Nóng"}</span>}
          <div className="ml-auto inline-flex items-center rounded-full border border-brown/20">
            <button type="button" onClick={() => cart.setQty(it.key, it.qty - 1)} aria-label={`Bớt một ${it.name}`} className="grid size-11 place-items-center rounded-full text-brown hover:bg-paper">
              <IconMinus size={16} />
            </button>
            <span className="tabular w-6 text-center font-semibold" aria-live="polite">
              {it.qty}
            </span>
            <button type="button" onClick={() => cart.setQty(it.key, it.qty + 1)} aria-label={`Thêm một ${it.name}`} className="grid size-11 place-items-center rounded-full text-brown hover:bg-paper">
              <IconPlus size={16} />
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

const input =
  "mt-1.5 block min-h-12 w-full rounded-card-sm border-2 border-brown/20 bg-cream px-4 text-[16px] text-brown placeholder:text-brown-soft focus:border-blue aria-[invalid=true]:border-red";

const STEPS: { id: Step; label: string }[] = [
  { id: "cart", label: "Giỏ hàng" },
  { id: "form", label: "Thông tin" },
  { id: "done", label: "Hoàn tất" },
];

/** Dòng "Xoá toàn bộ giỏ hàng": bấm lần 1 hỏi lại, bấm lần 2 trong 3 giây mới xoá (tránh lỡ tay). */
function ClearAll() {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <div className="flex justify-end py-3">
      <button
        type="button"
        onClick={() => (armed ? (cart.clear(), setArmed(false)) : setArmed(true))}
        className={`min-h-11 rounded-full px-4 text-[15px] font-semibold underline-offset-4 transition-colors hover:underline ${armed ? "bg-red-deep text-cream no-underline hover:no-underline" : "text-red-deep"}`}
      >
        <span aria-live="polite">{armed ? "Bấm lần nữa để xoá hết" : "Xoá toàn bộ giỏ hàng"}</span>
      </button>
    </div>
  );
}

export default function CartDrawer() {
  const s = useCart();
  const [step, setStep] = useState<Step>("cart");
  const [method, setMethod] = useState<Method>("delivery");
  const [zone, setZone] = useState<ShipZone | null>(null);
  const [pickupTime, setPickupTime] = useState(""); // "" = càng sớm càng tốt
  const [slots, setSlots] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ code: string; text: string; copied: boolean; saved: boolean } | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const count = cartCount(s);
  const subtotal = cartSubtotal(s);
  // Đếm tổng số chén chè thực tế trong giỏ (Set Chút = 5 chén, Mẹt Chút = 14 chén, món lẻ = 1 chén) để gợi mốc "Mua 5 tặng 1"
  const cupsInCart = s.items.reduce((sum, it) => {
    const perUnit = it.productId === "met-chut" ? 14 : it.productId.startsWith("met-") ? 5 : 1;
    return sum + perUnit * it.qty;
  }, 0);
  const cupsToReward = Math.max(0, 5 - cupsInCart);
  const ship = method === "delivery" ? quoteZone(zone) : null;
  const shipFee = ship && ship.ok ? ship.fee : 0;
  const total = subtotal + shipFee;

  useEffect(() => {
    if (step === "form" && count === 0) setStep("cart");
  }, [step, count]);

  // Mốc giờ lấy tính lúc mở form (giờ Việt Nam) — không render lúc SSR nên không lệch hydration
  useEffect(() => {
    if (step === "form") setSlots(pickupSlots(vnMinutes(), SITE.openMin, SITE.closeMin));
  }, [step]);

  useEffect(() => {
    if (!s.open) return;
    lastFocus.current = document.activeElement as HTMLElement;
    window.__lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return; // hộp Quyền riêng tư đang mở phía trên: để nó tự xử lý phím
      if (e.key === "Escape") cart.close();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          last.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      window.__lenis?.start();
      document.documentElement.style.overflow = "";
      lastFocus.current?.focus?.();
    };
  }, [s.open]);

  const close = () => {
    cart.close();
    if (step === "done") setTimeout(() => setStep("cart"), 320);
  };

  const checkField = (field: "name" | "phone" | "address", raw: string, force = false) => {
    const val = raw.trim();
    if (!force && !val && !errors[field]) return;
    let msg = "";
    if (field === "name" && !val) msg = "Cho mình xin tên nha";
    if (field === "phone" && !normalizePhone(val)) msg = "Số điện thoại cần 10 số, bắt đầu bằng 0";
    if (field === "address" && method === "delivery" && val.length < 5) msg = "Cho mình xin địa chỉ giao nhé";
    setErrors((prev) => {
      if (!msg && !prev[field]) return prev;
      const next = { ...prev };
      if (msg) next[field] = msg;
      else delete next[field];
      return next;
    });
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const phone = normalizePhone(String(fd.get("phone") || ""));
    const errs: Record<string, string> = {};
    if (!String(fd.get("name") || "").trim()) errs.name = "Cho mình xin tên nha";
    if (!phone) errs.phone = "Số điện thoại cần 10 số, bắt đầu bằng 0";
    if (method === "delivery") {
      if (String(fd.get("address") || "").trim().length < 5) errs.address = "Cho mình xin địa chỉ giao nhé";
      if (!ship || !ship.ok) errs.zone = ship?.label ?? "Chọn khoảng cách để mình tính phí ship nha";
    }
    setErrors(errs);
    if (Object.keys(errs).length) {
      panel.current?.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    // mở tab trước (trong cùng cú nhấn) để trình duyệt không chặn popup
    const zaloTab = window.open("about:blank", "_blank");
    setSending(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          phone,
          method,
          address: fd.get("address") || "",
          zone: method === "delivery" ? zone : null,
          pickupTime: method === "pickup" && pickupTime ? pickupTime : null,
          note: fd.get("note") || "",
          website: fd.get("website") || "",
          items: s.items.map((i) => ({ productId: i.productId, size: i.size, temp: i.temp, qty: i.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        zaloTab?.close();
        setErrors({ [data.field || "form"]: data.error || "Có lỗi, thử lại nhé", form: data.error || "Có lỗi, thử lại nhé" });
        return;
      }
      let copied = false;
      try {
        await navigator.clipboard.writeText(data.text);
        copied = true;
      } catch {
        /* trình duyệt chặn — có nút sao chép ở màn hình xong */
      }
      if (zaloTab) zaloTab.location.href = SITE.zalo;
      setDone({ code: data.code, text: data.text, copied, saved: data.saved });
      setStep("done");
      sound.play("success");
      cart.clear();
      mascot.react("ordered", "Đơn đã lên! Dán vào Zalo gửi nhà Chút nha.");
    } catch {
      zaloTab?.close();
      setErrors({ form: "Mạng đang chập chờn, bạn thử lại sau Chút nhé." });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={`fixed inset-0 z-[100] ${s.open ? "" : "pointer-events-none"}`} aria-hidden={!s.open}>
      <div aria-hidden onClick={close} className={`absolute inset-0 bg-brown-deep/45 transition-opacity duration-300 ${s.open ? "opacity-100" : "opacity-0"}`} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        inert={!s.open}
        className={`absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col bg-cream shadow-[-30px_0_60px_-30px_rgb(43_20_11/0.5)] transition-transform duration-300 ease-[var(--ease-out)] ${s.open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="border-b border-brown/12 px-5 py-4">
          <div className="flex items-center justify-between">
            <h2 id="cart-title" className="font-display text-2xl font-extrabold text-red-deep">
              {step === "cart" ? "Giỏ của bạn" : step === "form" ? "Thông tin đặt chè" : "Đặt xong rồi!"}
            </h2>
            <button type="button" onClick={close} aria-label="Đóng giỏ hàng" className="grid size-11 place-items-center rounded-full text-brown hover:bg-paper" data-autofocus>
              <IconClose size={20} />
            </button>
          </div>
          {(s.items.length > 0 || step !== "cart") && (
            <div className="mt-2.5" role="status" aria-live="polite">
              <div className="flex items-center justify-between text-[14px] font-semibold text-brown-soft">
                <span>
                  Bước {STEPS.findIndex((st) => st.id === step) + 1} / {STEPS.length} ·{" "}
                  <strong className="text-brown">{STEPS.find((st) => st.id === step)?.label}</strong>
                </span>
                {step === "form" && <span className="text-red-deep">Sắp xong rồi!</span>}
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5" aria-hidden>
                {STEPS.map((st, idx) => {
                  const activeIdx = STEPS.findIndex((x) => x.id === step);
                  return (
                    <span
                      key={st.id}
                      className={`h-1.5 rounded-full transition-colors duration-300 ${idx <= activeIdx ? "bg-red-deep" : "bg-brown/15"}`}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {step === "cart" && (
          <>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5" data-lenis-prevent>
              {s.items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <Image src="/images/mascot/de-thuong.webp" alt="Bé Chút làm dáng dễ thương" width={622} height={960} sizes="140px" className="mascot-shadow h-auto w-[120px]" />
                  <p className="mt-4 font-display text-xl font-bold text-brown">Giỏ đang trống trơn</p>
                  <p className="mt-1 text-brown-soft">Thêm một Chút chè cho đời thêm ngọt nha.</p>
                  <a
                    href="#menu"
                    onClick={(e) => {
                      e.preventDefault();
                      close();
                      requestAnimationFrame(() => scrollToId("menu"));
                    }}
                    className="btn btn-red mt-6"
                  >
                    Xem Menu Chút
                  </a>
                </div>
              ) : (
                <>
                  <ul>{s.items.map((it) => <Line key={it.key} it={it} />)}</ul>
                  <ClearAll />
                </>
              )}
            </div>
            {s.items.length > 0 && (
              <div className="border-t border-brown/12 px-5 py-4">
                {/* Thanh tiến độ tâm lý: gợi nhắc ưu đãi "Mua 5 chén tặng 1 chén" ngay lúc xem giỏ */}
                <div className="mb-3 rounded-card-sm border border-brown/12 bg-paper/80 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-[14px] font-semibold text-brown">
                    <IconGift size={16} className="shrink-0 text-red-deep" />
                    {cupsToReward === 0 ? (
                      <span>
                        Đủ mốc <strong className="text-red-deep">5 chén</strong> — nhớ đọc SĐT để tích điểm nhận <strong>1 chén tặng</strong> nha!
                      </span>
                    ) : (
                      <span>
                        Thêm <strong className="tabular text-red-deep">{cupsToReward} chén</strong> nữa là đủ mốc <strong>5 chén tặng 1 chén</strong>!
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-brown/12" aria-hidden>
                    <div
                      className="h-full rounded-full bg-red-deep transition-[width] duration-500 ease-[var(--ease-out)]"
                      style={{ width: `${Math.min(100, (cupsInCart / 5) * 100)}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-brown">Tạm tính ({count} món)</span>
                  <span className="tabular font-display text-2xl font-extrabold text-brown">{vnd(subtotal)}</span>
                </div>
                <button type="button" className="btn btn-red mt-3.5 w-full" onClick={() => setStep("form")}>
                  Thanh toán
                </button>
                <p className="mt-2 text-center text-[14px] text-brown-soft">Trả khi nhận chè: chuyển khoản QR hoặc tiền mặt — chưa cần trả online.</p>
              </div>
            )}
          </>
        )}

        {step === "form" && (
          <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5" data-lenis-prevent>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
              <label className="block font-label text-[16px] font-semibold text-brown">
                Tên của bạn
                <input
                  name="name"
                  autoComplete="name"
                  className={input}
                  placeholder="Minh Anh"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "cart-err-name" : undefined}
                  onBlur={(e) => checkField("name", e.currentTarget.value)}
                  onChange={(e) => errors.name && checkField("name", e.currentTarget.value, true)}
                />
                {errors.name && (
                  <span id="cart-err-name" className="mt-1 block text-[14px] font-normal text-red-deep">
                    {errors.name}
                  </span>
                )}
              </label>
              <label className="block font-label text-[16px] font-semibold text-brown">
                Số điện thoại
                <input
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  spellCheck={false}
                  className={`${input} tabular`}
                  placeholder="0865 507 760"
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? "phone-privacy cart-err-phone" : "phone-privacy"}
                  onBlur={(e) => checkField("phone", e.currentTarget.value)}
                  onChange={(e) => errors.phone && checkField("phone", e.currentTarget.value, true)}
                />
                {errors.phone && (
                  <span id="cart-err-phone" className="mt-1 block text-[14px] font-normal text-red-deep">
                    {errors.phone}
                  </span>
                )}
              </label>
              <p id="phone-privacy" className="-mt-2 text-[14px] text-brown-soft">
                Nhà Chút chỉ dùng số này để xác nhận đơn và cộng điểm, không chia sẻ cho ai.{" "}
                <button type="button" data-privacy-open className="-my-3 inline-flex min-h-11 items-center font-semibold text-red-deep underline underline-offset-4">
                  Xem chính sách
                </button>
              </p>
              <fieldset>
                <legend className="font-label text-[16px] font-semibold text-brown">Hình thức</legend>
                <div className="mt-1.5 grid gap-2">
                  {(Object.keys(METHOD_LABEL) as Method[]).map((m) => (
                    <label key={m} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[14px] border-2 px-4 transition-colors ${method === m ? "border-red bg-red/10" : "border-brown/15"}`}>
                      <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} className="size-4 accent-[var(--chut-red)]" />
                      <span className="font-semibold text-brown">{METHOD_LABEL[m]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {method === "delivery" && (
                <>
                  <label className="block font-label text-[16px] font-semibold text-brown">
                    Địa chỉ giao
                    <input
                      name="address"
                      autoComplete="street-address"
                      className={input}
                      placeholder="Số nhà, đường, phường…"
                      aria-invalid={!!errors.address}
                      aria-describedby={errors.address ? "cart-err-address" : undefined}
                      onBlur={(e) => checkField("address", e.currentTarget.value)}
                      onChange={(e) => errors.address && checkField("address", e.currentTarget.value, true)}
                    />
                    {errors.address && (
                      <span id="cart-err-address" className="mt-1 block text-[14px] font-normal text-red-deep">
                        {errors.address}
                      </span>
                    )}
                  </label>
                  {/* Benchmark 21/12 (#5): chọn mức khoảng cách thay vì tự gõ số km */}
                  <fieldset aria-describedby="ship-note">
                    <legend className="font-label text-[16px] font-semibold text-brown">Khoảng cách tới quán</legend>
                    <div className="mt-1.5 grid grid-cols-3 gap-2" role="radiogroup">
                      {SHIP_ZONES.map((z) => (
                        <label
                          key={z}
                          className={`flex min-h-[60px] cursor-pointer flex-col items-center justify-center rounded-card-sm border-2 px-1 text-center transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-blue ${
                            zone === z ? "border-red bg-red/10" : errors.zone ? "border-red/60" : "border-brown/15"
                          }`}
                        >
                          <input type="radio" name="zone" value={z} checked={zone === z} onChange={() => setZone(z)} className="sr-only" />
                          <span className="text-[15px] font-bold leading-tight text-brown">{ZONE_LABEL[z]}</span>
                          <span className={`mt-0.5 text-[14px] leading-tight ${zone === z ? "text-red-deep" : "text-brown-soft"}`}>{ZONE_NOTE[z]}</span>
                        </label>
                      ))}
                    </div>
                    <p id="ship-note" aria-live="polite" className={`mt-1.5 text-[14px] ${errors.zone && !zone ? "text-red-deep" : "text-brown-soft"}`}>
                      {zone ? ship?.label : errors.zone ?? "Trên 15 km nhà Chút chưa giao được."}{" "}
                      <a href={SITE.directions} target="_blank" rel="noopener noreferrer" className="-my-3 inline-flex min-h-11 items-center font-semibold text-blue underline-offset-4 hover:underline">
                        Xem khoảng cách trên bản đồ ↗
                      </a>
                    </p>
                  </fieldset>
                </>
              )}
              {method === "pickup" && (
                <label className="block font-label text-[16px] font-semibold text-brown">
                  Giờ ghé lấy
                  <select name="pickupTime" value={pickupTime} onChange={(e) => setPickupTime(e.target.value)} className={`${input} tabular appearance-auto`}>
                    <option value="">{slots.length ? "Càng sớm càng tốt (~15 phút)" : "Quán đã nghỉ — sáng mai từ 8:00"}</option>
                    {slots.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="block font-label text-[16px] font-semibold text-brown">
                Ghi chú <span className="font-normal text-brown-soft">(không bắt buộc)</span>
                <textarea name="note" rows={2} maxLength={500} className={`${input} py-3`} placeholder="Ít đường, thêm đá, giao trước 5h…" />
              </label>
              {errors.form && (
                <p role="alert" className="rounded-[12px] bg-red/10 px-4 py-3 text-[15px] text-red-deep">
                  {errors.form}
                </p>
              )}
            </div>
            <div className="border-t border-brown/12 px-5 py-4">
              <dl className="tabular space-y-1 text-[15px] text-brown">
                <div className="flex justify-between">
                  <dt>Tạm tính</dt>
                  <dd>{vnd(subtotal)}</dd>
                </div>
                {method === "delivery" && (
                  <div className="flex justify-between">
                    <dt>Phí ship</dt>
                    <dd>{ship && ship.ok ? (ship.pending ? "Báo qua Zalo" : ship.fee === 0 ? "Freeship" : vnd(ship.fee)) : "—"}</dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between pt-1">
                  <dt className="font-semibold">Tổng</dt>
                  <dd className="font-display text-2xl font-extrabold">{vnd(total)}</dd>
                </div>
              </dl>
              <div className="mt-3 flex gap-2">
                <button type="button" className="btn btn-ghost" onClick={() => setStep("cart")}>
                  Quay lại
                </button>
                <button type="submit" className="btn btn-red flex-1" disabled={sending || count === 0}>
                  {sending ? "Đợi Chút…" : "Đặt qua Zalo"}
                </button>
              </div>
              <p className="mt-2 text-center font-label text-[14px] text-brown-soft">
                Nội dung đơn sẽ được sao chép để dán gửi Zalo. Trả khi nhận (QR hoặc tiền mặt) — cần đổi món hay huỷ đơn, nhắn Zalo trước khi chè lên đường nhé.
              </p>
            </div>
          </form>
        )}

        {step === "done" && done && (
          <div className="flex-1 overflow-y-auto px-5 py-6" data-lenis-prevent>
            <div className="flex items-center gap-4">
              <Image src="/images/mascot/chu-mieng.webp" alt="Bé Chút cầm chén chè chu miệng ăn mừng" width={705} height={960} sizes="110px" className="mascot-shadow h-auto w-[96px]" />
              <div>
                <p className="font-display text-xl font-bold text-brown">Đơn #{done.code} đã sẵn sàng!</p>
                <p className="mt-1 text-[15px] text-brown">
                  {done.copied ? "Nội dung đơn đã được sao chép." : "Bấm “Sao chép đơn” bên dưới nhé."} Dán vào khung chat Zalo của nhà Chút rồi gửi là xong.
                </p>
              </div>
            </div>
            <pre className="mt-5 whitespace-pre-wrap rounded-[16px] bg-paper p-4 font-sans text-[14px] leading-relaxed text-brown">{done.text}</pre>
            <div className="mt-4 grid gap-2">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(done.text);
                    setDone({ ...done, copied: true });
                  } catch {
                    /* bỏ qua */
                  }
                }}
              >
                {done.copied ? (
                  <>
                    <IconCheck size={18} /> Đã sao chép
                  </>
                ) : (
                  "Sao chép đơn"
                )}
              </button>
              <a href={SITE.zalo} target="_blank" rel="noopener noreferrer" className="btn btn-red">
                Mở Zalo nhà Chút
              </a>
            </div>
            {!done.saved && <p className="mt-4 font-label text-[14px] text-brown-soft">Bản demo: đơn chưa được lưu vì chưa nối Supabase.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
