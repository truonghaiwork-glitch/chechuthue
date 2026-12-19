// API tạo đơn — LUỒNG GIẢ LẬP: lưu đơn vào Supabase (nếu đã cấu hình) rồi client mở Zalo + sao chép nội dung đơn.
// Giá luôn được tính lại ở server từ menu, không tin giá gửi lên từ trình duyệt.
import { NextResponse } from "next/server";
import { getMenu } from "@/lib/queries";
import { orderSchema, orderText, type PricedLine } from "@/lib/order";
import { quoteShipping } from "@/lib/shipping";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { supabasePublic, supabaseService } from "@/lib/supabase/server";

export async function POST(req: Request) {
  if (!rateLimit(`order:${clientIp(req)}`, 5, 10 * 60_000)) {
    return NextResponse.json({ error: "Bạn đặt hơi dồn dập rồi, đợi Chút rồi thử lại nhé." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json({ error: first?.message ?? "Thông tin chưa đủ", field: first?.path.join(".") }, { status: 400 });
  }
  const o = parsed.data;
  if (o.website) return NextResponse.json({ error: "Bot?" }, { status: 400 });

  const menu = await getMenu();
  const lines: PricedLine[] = [];
  for (const it of o.items) {
    const p = menu.products.find((x) => x.id === it.productId);
    if (p) {
      const size = it.size ?? "M";
      const temp = it.temp && ((it.temp === "nong" && p.hot) || (it.temp === "lanh" && p.cold)) ? it.temp : p.cold ? "lanh" : "nong";
      lines.push({ name: p.name, size, temp, qty: it.qty, unitPrice: size === "M" ? p.priceM : p.priceL });
      continue;
    }
    if (it.productId === menu.met.id) {
      lines.push({ name: menu.met.name, size: null, temp: null, qty: it.qty, unitPrice: menu.met.price });
      continue;
    }
    const line = menu.lines.find((l) => `met-${l.id}` === it.productId);
    if (line) {
      lines.push({ name: line.metName, size: null, temp: null, qty: it.qty, unitPrice: line.metPrice });
      continue;
    }
    return NextResponse.json({ error: "Có món không còn trong menu, bạn xoá khỏi giỏ giúp mình nha." }, { status: 400 });
  }

  const subtotal = lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
  let shipFee = 0;
  if (o.method === "delivery") {
    const q = quoteShipping(o.distanceKm ?? null);
    if (!q.ok) return NextResponse.json({ error: q.label, field: "distanceKm" }, { status: 400 });
    shipFee = q.fee;
  }
  const total = subtotal + shipFee;
  const code = `C${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const text = orderText({ code, name: o.name, phone: o.phone, method: o.method, address: o.address, distanceKm: o.distanceKm, note: o.note, lines, subtotal, shipFee, total });

  let saved = false;
  const sb = supabaseService() ?? supabasePublic();
  if (sb) {
    try {
      const { error } = await sb.from("orders").insert({
        code,
        customer_name: o.name,
        phone: o.phone,
        method: o.method,
        address: o.method === "delivery" ? o.address : null,
        distance_km: o.method === "delivery" ? o.distanceKm : null,
        note: o.note || null,
        items: lines,
        subtotal,
        ship_fee: shipFee,
        total,
        status: "new",
      });
      if (error) {
        console.error("order insert fallback (still returning Zalo order text):", error.message);
      } else {
        saved = true;
      }
    } catch (err) {
      console.error("order insert exception:", err);
    }
  }
  return NextResponse.json({ code, total, text, saved });
}
