// Tra cứu điểm public (không OTP): chỉ trả số chén đã tích / số chén còn thiếu — không trả tên, không trả lịch sử.
import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { supabaseService } from "@/lib/supabase/server";

const GOAL = 5;
const schema = z.object({ phone: z.string().regex(/^0\d{9}$/) });

export async function POST(req: Request) {
  if (!rateLimit(`loyalty:${clientIp(req)}`, 10, 60_000)) {
    return NextResponse.json({ error: "Tra cứu nhanh quá rồi, đợi một Chút nhé." }, { status: 429 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Số điện thoại chưa đúng — nhập 10 số, bắt đầu bằng 0 nha." }, { status: 400 });

  const sb = supabaseService();
  if (!sb) {
    // Chưa nối Supabase: trả số minh hoạ ổn định theo SĐT để demo giao diện
    const cups = Number(parsed.data.phone.slice(-1)) % (GOAL + 1);
    return NextResponse.json({ cups, need: Math.max(0, GOAL - cups), demo: true });
  }
  const { data, error } = await sb.from("loyalty").select("cups").eq("phone", parsed.data.phone).maybeSingle();
  if (error) return NextResponse.json({ error: "Hệ thống đang bận, thử lại sau Chút nhé." }, { status: 500 });
  const cups = Math.min(data?.cups ?? 0, GOAL);
  return NextResponse.json({ cups, need: Math.max(0, GOAL - cups) });
}
