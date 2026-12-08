import { supabaseServer } from "@/lib/supabase/server";
import { vnd } from "@/lib/format";
import { METHOD_LABEL, type Method, type PricedLine } from "@/lib/order";
import { updateOrderStatus } from "../actions";

const STATUS: Record<string, string> = {
  new: "Mới",
  confirmed: "Đã xác nhận",
  making: "Đang làm",
  delivering: "Đang giao",
  done: "Hoàn tất",
  cancelled: "Huỷ",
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
  let q = sb.from("orders").select("*").order("created_at", { ascending: false }).limit(100);
  if (status && status in STATUS) q = q.eq("status", status);
  const { data, error } = await q;
  const orders = (data ?? []) as Order[];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-3xl font-extrabold text-brown">Đơn hàng</h1>
        <nav className="flex flex-wrap gap-1" aria-label="Lọc trạng thái">
          <a href="/admin" className={`rounded-full px-3 py-2 text-[14px] font-semibold ${!status ? "bg-brown text-cream" : "text-brown hover:bg-red/10"}`}>
            Tất cả
          </a>
          {Object.entries(STATUS).map(([k, v]) => (
            <a key={k} href={`/admin?status=${k}`} className={`rounded-full px-3 py-2 text-[14px] font-semibold ${status === k ? "bg-brown text-cream" : "text-brown hover:bg-red/10"}`}>
              {v}
            </a>
          ))}
        </nav>
      </div>
      {error && <p className="mt-4 text-red-deep">Lỗi tải đơn: {error.message}</p>}
      {orders.length === 0 && !error && <p className="mt-8 text-brown-soft">Chưa có đơn nào{status ? " ở trạng thái này" : ""}.</p>}
      <ul className="mt-6 divide-y divide-brown/15 rounded-[18px] bg-cream">
        {orders.map((o) => (
          <li key={o.id} className="grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto]">
            <div>
              <p className="font-display text-lg font-bold text-brown">#{o.code}</p>
              <p className="text-[14px] text-brown-soft">{new Date(o.created_at).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</p>
              <p className="mt-2 font-semibold text-brown">{o.customer_name}</p>
              <a href={`tel:${o.phone}`} className="tabular text-blue-deep underline">
                {o.phone}
              </a>
              <p className="mt-1 text-[14px] text-brown">
                {METHOD_LABEL[o.method]}
                {o.address ? ` · ${o.address} (~${o.distance_km} km)` : ""}
              </p>
              {o.note && <p className="mt-1 text-[14px] italic text-brown-soft">“{o.note}”</p>}
            </div>
            <ul className="text-[14px] text-brown">
              {o.items.map((it, i) => (
                <li key={i} className="flex justify-between gap-3 border-b border-brown/10 py-1">
                  <span>
                    {it.qty} × {it.name}
                    {it.size ? ` (${it.size}${it.temp ? `, ${it.temp === "lanh" ? "lạnh" : "nóng"}` : ""})` : ""}
                  </span>
                  <span className="tabular">{vnd(it.unitPrice * it.qty)}</span>
                </li>
              ))}
              <li className="flex justify-between pt-2 font-bold">
                <span>Tổng{o.ship_fee ? ` (ship ${vnd(o.ship_fee)})` : ""}</span>
                <span className="tabular">{vnd(o.total)}</span>
              </li>
            </ul>
            <form action={updateOrderStatus} className="flex items-start gap-2">
              <input type="hidden" name="id" value={o.id} />
              <label className="sr-only" htmlFor={`st-${o.id}`}>
                Trạng thái đơn {o.code}
              </label>
              <select id={`st-${o.id}`} name="status" defaultValue={o.status} className="min-h-11 rounded-[12px] border-2 border-brown/15 bg-cream px-3 text-[15px] text-brown">
                {Object.entries(STATUS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn btn-red !min-h-11 !px-4 !text-[14px]">
                Cập nhật
              </button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
