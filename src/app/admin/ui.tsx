"use client";
// Thành phần UI dùng chung cho khu vực quản trị (client):
// - ActionForm / Submit (col-span-full an toàn trong grid, badge trạng thái rõ ràng)
// - AdminNav (tô nổi tab đang mở theo pathname)
// - OrderStatusForm (đổi trạng thái đơn có phản hồi tức thì)
// - QuickQtyInput (chọn nhanh 1 chạm số chén tích điểm)
// - LoyaltyTable (tìm kiếm nhanh SĐT + thanh tiến trình 5 chén)
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import type { ActionState } from "./actions";

export function Submit({
  children = "Lưu",
  pendingLabel = "Đang lưu…",
  className = "",
}: {
  children?: React.ReactNode;
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`btn btn-red !min-h-11 !px-5 !text-[15px] ${className}`}>
      {pending ? pendingLabel : children}
    </button>
  );
}

export function ActionForm({
  action,
  children,
  className = "",
  submitLabel = "Lưu",
}: {
  action: (s: ActionState, fd: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
  submitLabel?: string;
}) {
  const [state, formAction] = useActionState(action, null);
  return (
    <form action={formAction} className={className}>
      {children}
      <div className="col-span-full mt-2 flex flex-wrap items-center gap-3 pt-1">
        <Submit>{submitLabel}</Submit>
        <p aria-live="polite" className="text-[14px] font-semibold">
          {state?.error && (
            <span className="inline-flex items-center rounded-full bg-red/10 px-3 py-1 text-red-deep">
              {state.error}
            </span>
          )}
          {state?.message && !state?.error && (
            <span className="inline-flex items-center rounded-full bg-green/12 px-3 py-1 text-green">
              ✓ {state.message}
            </span>
          )}
        </p>
      </div>
    </form>
  );
}

const NAV_TABS = [
  { href: "/admin", label: "Đơn hàng", exact: true },
  { href: "/admin/menu", label: "Menu", exact: false },
  { href: "/admin/loyalty", label: "Tích điểm", exact: false },
  { href: "/admin/content", label: "Nội dung", exact: false },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Quản trị"
      className="order-3 -mx-1 flex w-full gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] md:order-none md:w-auto md:pb-0"
    >
      {NAV_TABS.map((t) => {
        const active = t.exact ? pathname === t.href : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-[14px] font-bold transition-colors ${
              active
                ? "bg-brown text-cream shadow-[0_3px_0_var(--chut-brown-deep)]"
                : "text-brown hover:bg-red/10"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function OrderStatusForm({
  id,
  code,
  currentStatus,
  statuses,
  action,
}: {
  id: string;
  code: string;
  currentStatus: string;
  statuses: Record<string, string>;
  action: (s: ActionState, fd: FormData) => Promise<ActionState>;
}) {
  const [state, formAction] = useActionState(action, null);
  return (
    <form action={formAction} className="flex flex-col items-stretch gap-2 sm:items-end">
      <input type="hidden" name="id" value={id} />
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor={`st-${id}`}>
          Trạng thái đơn {code}
        </label>
        <select
          id={`st-${id}`}
          name="status"
          defaultValue={currentStatus}
          className="min-h-11 rounded-[12px] border-2 border-brown/20 bg-paper/60 px-3 text-[14px] font-semibold text-brown focus:border-blue"
        >
          {Object.entries(statuses).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <Submit pendingLabel="…" className="!px-4 !text-[14px]">
          Cập nhật
        </Submit>
      </div>
      {state?.error && <span className="text-[13px] font-semibold text-red-deep">{state.error}</span>}
      {state?.message && !state?.error && <span className="text-[13px] font-semibold text-green">✓ {state.message}</span>}
    </form>
  );
}

export function QuickQtyInput({ name = "qty" }: { name?: string }) {
  const [qty, setQty] = useState(1);
  return (
    <div>
      <label className={label}>
        Số chén vừa mua
        <input
          name={name}
          type="number"
          min={1}
          max={50}
          value={qty}
          onChange={(e) => setQty(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
          className={`${field} tabular`}
        />
      </label>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Chọn nhanh số chén">
        {[1, 2, 3, 5, 10].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setQty(n)}
            className={`min-h-9 rounded-full border px-3 text-[13px] font-bold transition-colors ${
              qty === n
                ? "border-brown bg-yellow text-brown"
                : "border-brown/20 bg-paper/70 text-brown hover:bg-paper"
            }`}
          >
            +{n} chén
          </button>
        ))}
      </div>
    </div>
  );
}

export type LoyaltyRow = { phone: string; cups: number; redeemed: number; updated_at: string };

export function LoyaltyTable({ rows }: { rows: LoyaltyRow[] }) {
  const [query, setQuery] = useState("");
  const q = query.replace(/\D/g, "");
  const filtered = q ? rows.filter((r) => r.phone.includes(q)) : rows;

  return (
    <div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <label className="relative block w-full sm:max-w-[300px]">
          <span className="sr-only">Tìm theo số điện thoại</span>
          <input
            type="search"
            inputMode="tel"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm nhanh theo SĐT khách…"
            className="min-h-11 w-full rounded-full border-2 border-brown/15 bg-cream px-4 text-[14px] text-brown placeholder:text-brown-soft/70 focus:border-blue"
          />
        </label>
        <p className="text-[13px] font-semibold text-brown-soft">
          Hiển thị <span className="tabular text-brown">{filtered.length}</span> / {rows.length} khách gần nhất
        </p>
      </div>

      <div className="mt-3 overflow-x-auto rounded-[18px] border border-brown/12 bg-cream shadow-[0_12px_30px_-24px_rgb(43_20_11/0.45)]">
        <table className="tabular w-full text-left text-[15px] text-brown">
          <thead className="bg-red/8 text-[13px] uppercase tracking-[0.03em] text-brown-soft">
            <tr>
              <th className="px-4 py-3 font-bold">SĐT</th>
              <th className="px-4 py-3 font-bold">Đang tích (mốc 5)</th>
              <th className="px-4 py-3 font-bold">Đã đổi</th>
              <th className="hidden px-4 py-3 font-bold sm:table-cell">Cập nhật</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const pct = Math.min(100, Math.round((r.cups / 5) * 100));
              return (
                <tr key={r.phone} className="border-t border-brown/10">
                  <td className="px-4 py-3 font-semibold">{r.phone}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-bold">{r.cups}</span>
                      <span className="hidden h-2 w-20 overflow-hidden rounded-full bg-brown/10 xs:inline-block sm:inline-block" aria-hidden>
                        <span className={`block h-full rounded-full ${r.cups >= 5 ? "bg-green" : "bg-red"}`} style={{ width: `${pct}%` }} />
                      </span>
                      {r.cups >= 5 && (
                        <span className="rounded-full bg-yellow px-2.5 py-0.5 text-[12px] font-extrabold text-brown-deep">
                          Đủ đổi
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">{r.redeemed}</td>
                  <td className="hidden px-4 py-3 text-[13px] text-brown-soft sm:table-cell">
                    {new Date(r.updated_at).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-brown-soft">
                  {q ? `Không tìm thấy khách có SĐT chứa "${q}".` : "Chưa có khách nào tích điểm."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const field =
  "mt-1 block min-h-11 w-full rounded-[12px] border-2 border-brown/15 bg-cream px-3 text-[15px] text-brown transition-colors focus:border-blue";
export const label = "block font-label text-[14px] font-bold text-brown";
