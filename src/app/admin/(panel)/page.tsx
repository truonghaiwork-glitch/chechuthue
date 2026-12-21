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
  let revenueToday = 0;
  let todayOrders = 0;
  let activeCount = 0;
  const todayStr = new Date().toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
  for (const o of allOrders) {
    counts[o.status] = (counts[o.status] ?? 0) + 1;
    const isToday = new Date(o.created_at).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) === todayStr;
    if (isToday) todayOrders++;
    if (o.status === "done") {
      revenueDone += o.total;
      if (isToday) revenueToday += o.total;
    }
    if (o.status === "confirmed" || o.status === "making" || o.status === "delivering") activeCount++;
  }

  const orders = status && status in STATUS ? allOrders.filter((o) => o.status === status) : allOrders;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-brown">Đơn hàng</h1>
          <p className="mt-1 text-[14px] text-brown-soft">100 đơn gần nhất từ trang đặt chè trực tuyến</p>
        </div>
      </div>

      {/* Thống kê bất đối xứng: thẻ Doanh thu rộng hơn làm tâm điểm, kèm đối chiếu trong ngày */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-12">
        <div className="col-span-2 rounded-card-md border border-brown/10 bg-surface p-5 lg:col-span-5">
          <p className="text-[13px] font-medium text-brown-soft">Doanh thu hoàn tất</p>
          <p className="tabular mt-1.5 font-display text-3xl font-bold leading-none text-brown">{vnd(revenueDone)}</p>
          <p className="tabular mt-2 text-[13px] text-brown-soft">
            Hôm nay: <span className="font-medium text-green">{vnd(revenueToday)}</span>
          </p>
        </div>
        <div className="rounded-card-md border border-brown/10 bg-surface p-5 lg:col-span-3">
          <p className="text-[13px] font-medium text-brown-soft">Đơn mới cần duyệt</p>
          <p className="tabular mt-1.5 font-display text-3xl font-bold leading-none text-red-deep">{counts.new ?? 0}</p>
          <p className="mt-2 text-[13px] text-brown-soft">{(counts.new ?? 0) > 0 ? "Cần xác nhận qua Zalo" : "Không có đơn tồn"}</p>
        </div>
        <div className="rounded-card-md border border-brown/10 bg-surface p-5 lg:col-span-2">
          <p className="text-[13px] font-medium text-brown-soft">Đang làm / giao</p>
          <p className="tabular mt-1.5 font-display text-2xl font-semibold leading-none text-brown">{activeCount}</p>
          <p className="mt-2 text-[13px] text-brown-soft">Đơn đang xử lý</p>
        </div>
        <div className="col-span-2 rounded-card-md border border-brown/10 bg-surface p-5 lg:col-span-2">
          <p className="text-[13px] font-medium text-brown-soft">Tổng đơn</p>
          <p className="tabular mt-1.5 font-display text-2xl font-semibold leading-none text-brown">{allOrders.length}</p>
          <p className="tabular mt-2 text-[13px] text-brown-soft">{todayOrders} đơn hôm nay</p>
        </div>
      </div>

      {/* Bộ lọc trạng thái kèm số lượng */}
      <nav className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]" aria-label="Lọc trạng thái">
        <Link
          href="/admin"
          className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[14px] transition-colors ${
            !status ? "bg-brown font-semibold text-cream" : "bg-surface font-medium text-brown ring-1 ring-brown/12 hover:bg-paper/60"
          }`}
        >
          Tất cả <span className="tabular text-[13px] opacity-75">{allOrders.length}</span>
        </Link>
        {Object.entries(STATUS).map(([k, v]) => (
          <Link
            key={k}
            href={`/admin?status=${k}`}
            className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[14px] transition-colors ${
              status === k ? "bg-brown font-semibold text-cream" : "bg-surface font-medium text-brown ring-1 ring-brown/12 hover:bg-paper/60"
            }`}
          >
            {v} <span className="tabular text-[13px] opacity-75">{counts[k] ?? 0}</span>
          </Link>
        ))}
      </nav>

      {error && (
        <p role="alert" className="rounded-card-sm border border-red/20 bg-red/8 p-4 text-[15px] font-medium text-red-deep">
          Lỗi tải đơn: {error.message}
        </p>
      )}
      {orders.length === 0 && !error && (
        <div className="rounded-card-md border border-brown/10 bg-surface p-10 text-center text-brown-soft">
          Chưa có đơn nào{status ? ` ở trạng thái “${STATUS[status]}”` : ""}
        </div>
      )}

      {orders.length > 0 && (
        <ul className="divide-y divide-brown/10 overflow-hidden rounded-card-md border border-brown/10 bg-surface">
          {orders.map((o) => (
            <li key={o.id} className="grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_auto]">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="tabular font-display text-lg font-bold text-brown">#{o.code}</p>
                  <span className={`rounded-md px-2 py-0.5 text-[12px] font-semibold ${STATUS_BADGE[o.status] ?? "bg-paper text-brown"}`}>
                    {STATUS[o.status] ?? o.status}
                  </span>
                </div>
                <p className="tabular mt-0.5 text-[13px] text-brown-soft">
                  {new Date(o.created_at).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}
                </p>
                <p className="mt-2 font-semibold text-brown">{o.customer_name}</p>
                <a href={`tel:${o.phone}`} className="tabular inline-flex min-h-9 items-center font-medium text-blue-deep underline">
                  {o.phone}
                </a>
                <p className="mt-1 text-[14px] text-brown">
                  {METHOD_LABEL[o.method]}
                  {o.address ? ` · ${o.address}${o.distance_km ? ` (~${o.distance_km} km)` : ""}` : ""}
                </p>
                {o.note && <p className="mt-1.5 rounded-lg bg-cream/80 px-3 py-1.5 text-[13px] text-brown-soft">Ghi chú: {o.note}</p>}
              </div>

              <ul className="text-[14px] text-brown">
                {o.items.map((it, i) => (
                  <li key={i} className="flex justify-between gap-3 border-b border-brown/8 py-1.5">
                    <span>
                      <strong className="tabular font-semibold">{it.qty} ×</strong> {it.name}
                      {it.size ? ` (${it.size}${it.temp ? `, ${it.temp === "lanh" ? "lạnh" : "nóng"}` : ""})` : ""}
                    </span>
                    <span className="tabular shrink-0 font-medium">{vnd(it.unitPrice * it.qty)}</span>
                  </li>
                ))}
                <li className="flex justify-between pt-2.5 text-[15px] font-semibold text-brown">
                  <span>Tổng{o.ship_fee ? ` (gồm ship ${vnd(o.ship_fee)})` : ""}</span>
                  <span className="tabular font-bold text-red-deep">{vnd(o.total)}</span>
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
