import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import { vnd } from "@/lib/format";
import { METHOD_LABEL, type Method, type PricedLine } from "@/lib/order";
import { updateOrderStatus } from "../actions";
import { OrderStatusForm } from "../ui";

const STATUS: Record<string, string> = {
  new: "Mới",
  confirmed: "Đã xác nhận",
  making: "Đang làm",
  delivering: "Đang giao",
  done: "Hoàn tất",
  cancelled: "Huỷ",
};

const STATUS_BADGE: Record<string, string> = {
  new: "bg-yellow text-brown-deep",
  confirmed: "bg-blue/15 text-blue-deep",
  making: "bg-red/15 text-red-deep",
  delivering: "bg-blue text-cream",
  done: "bg-green/15 text-green",
  cancelled: "bg-brown/10 text-brown-soft",
};

type Order = {
  id: string;
  code: string;
  customer_name: string;
  phone: string;
  method: Method;
  address: string | null;
  distance_km: number | null;
  note: string | null;
  items: PricedLine[];
  total: number;
  ship_fee: number;
  status: string;
  created_at: string;
};

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const sb = (await supabaseServer())!;
  const { data, error } = await sb.from("orders").select("*").order("created_at", { ascending: false }).limit(100);
  const allOrders = (data ?? []) as Order[];

  const counts: Record<string, number> = {};
  let revenueDone = 0;
  let activeCount = 0;
  for (const o of allOrders) {
    counts[o.status] = (counts[o.status] ?? 0) + 1;
    if (o.status === "done") revenueDone += o.total;
    if (o.status === "confirmed" || o.status === "making" || o.status === "delivering") activeCount++;
  }

  const orders = status && status in STATUS ? allOrders.filter((o) => o.status === status) : allOrders;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-brown">Đơn hàng</h1>
          <p className="mt-1 text-[14px] text-brown-soft">100 đơn gần nhất từ trang đặt chè trực tuyến.</p>
        </div>
      </div>

      {/* Thống kê nhanh 4 chỉ số vận hành */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-[18px] border border-brown/12 bg-cream p-4">
          <p className="text-[13px] font-semibold text-brown-soft">Tổng đơn gần đây</p>
          <p className="tabular mt-1 font-display text-2xl font-extrabold text-brown">{allOrders.length}</p>
        </div>
        <div className="rounded-[18px] border border-brown/12 bg-cream p-4">
          <p className="text-[13px] font-semibold text-brown-soft">Đơn mới cần duyệt</p>
          <p className="tabular mt-1 font-display text-2xl font-extrabold text-red-deep">{counts.new ?? 0}</p>
        </div>
        <div className="rounded-[18px] border border-brown/12 bg-cream p-4">
          <p className="text-[13px] font-semibold text-brown-soft">Đang làm / giao</p>
          <p className="tabular mt-1 font-display text-2xl font-extrabold text-blue-deep">{activeCount}</p>
        </div>
        <div className="rounded-[18px] border border-brown/12 bg-cream p-4">
          <p className="text-[13px] font-semibold text-brown-soft">Doanh thu hoàn tất</p>
          <p className="tabular mt-1 font-display text-2xl font-extrabold text-green">{vnd(revenueDone)}</p>
        </div>
      </div>

      {/* Bộ lọc trạng thái kèm số lượng */}
      <nav className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]" aria-label="Lọc trạng thái">
        <Link
          href="/admin"
          className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-bold transition-colors ${
            !status ? "bg-brown text-cream" : "bg-cream text-brown ring-1 ring-brown/15 hover:bg-red/10"
          }`}
        >
          Tất cả <span className="tabular opacity-75">({allOrders.length})</span>
        </Link>
        {Object.entries(STATUS).map(([k, v]) => (
          <Link
            key={k}
            href={`/admin?status=${k}`}
            className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-bold transition-colors ${
              status === k ? "bg-brown text-cream" : "bg-cream text-brown ring-1 ring-brown/15 hover:bg-red/10"
            }`}
          >
            {v} <span className="tabular opacity-75">({counts[k] ?? 0})</span>
          </Link>
        ))}
      </nav>

      {error && (
        <p role="alert" className="rounded-[14px] border border-red/25 bg-red/10 p-4 text-[15px] font-semibold text-red-deep">
          Lỗi tải đơn: {error.message}
        </p>
      )}
      {orders.length === 0 && !error && (
        <div className="rounded-[18px] border border-brown/12 bg-cream p-10 text-center text-brown-soft">
          Chưa có đơn nào{status ? ` ở trạng thái “${STATUS[status]}”` : ""}.
        </div>
      )}

      {orders.length > 0 && (
        <ul className="divide-y divide-brown/12 overflow-hidden rounded-[20px] border border-brown/12 bg-cream shadow-[0_14px_34px_-26px_rgb(43_20_11/0.45)]">
          {orders.map((o) => (
            <li key={o.id} className="grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_auto]">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-lg font-extrabold text-brown">#{o.code}</p>
                  <span className={`rounded-full px-2.5 py-0.5 text-[12px] font-extrabold ${STATUS_BADGE[o.status] ?? "bg-paper text-brown"}`}>
                    {STATUS[o.status] ?? o.status}
                  </span>
                </div>
                <p className="mt-0.5 text-[13px] text-brown-soft">
                  {new Date(o.created_at).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}
                </p>
                <p className="mt-2 font-bold text-brown">{o.customer_name}</p>
                <a href={`tel:${o.phone}`} className="tabular inline-flex min-h-9 items-center font-semibold text-blue-deep underline">
                  {o.phone}
                </a>
                <p className="mt-1 text-[14px] text-brown">
                  {METHOD_LABEL[o.method]}
                  {o.address ? ` · ${o.address}${o.distance_km ? ` (~${o.distance_km} km)` : ""}` : ""}
                </p>
                {o.note && <p className="mt-1.5 rounded-[10px] bg-paper/80 px-3 py-1.5 text-[13px] italic text-brown">“{o.note}”</p>}
              </div>

              <ul className="text-[14px] text-brown">
                {o.items.map((it, i) => (
                  <li key={i} className="flex justify-between gap-3 border-b border-brown/10 py-1.5">
                    <span>
                      <strong>{it.qty} ×</strong> {it.name}
                      {it.size ? ` (${it.size}${it.temp ? `, ${it.temp === "lanh" ? "lạnh" : "nóng"}` : ""})` : ""}
                    </span>
                    <span className="tabular shrink-0 font-semibold">{vnd(it.unitPrice * it.qty)}</span>
                  </li>
                ))}
                <li className="flex justify-between pt-2.5 text-[15px] font-extrabold text-red-deep">
                  <span>Tổng{o.ship_fee ? ` (gồm ship ${vnd(o.ship_fee)})` : ""}</span>
                  <span className="tabular">{vnd(o.total)}</span>
                </li>
              </ul>

              <OrderStatusForm id={o.id} code={o.code} currentStatus={o.status} statuses={STATUS} action={updateOrderStatus} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
