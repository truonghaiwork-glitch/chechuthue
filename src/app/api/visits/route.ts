// API đếm lượt truy cập trang — lưu vào bảng site_content (key = "page_visits") trên Supabase,
// có fallback bộ nhớ cục bộ để không bao giờ lỗi 500 khi Supabase tạm ngưng/offline.
import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { supabasePublic, supabaseService } from "@/lib/supabase/server";

const CONTENT_KEY = "page_visits";

// Fallback trong tiến trình Node khi chưa cấu hình hoặc không kết nối được Supabase
let memoryCount = 0;

function extractCount(val: unknown): number | null {
  if (!val || typeof val !== "object") return null;
  const n = (val as { count?: unknown }).count;
  return typeof n === "number" && Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
}

async function readSupabaseCount(): Promise<number | null> {
  const sb = supabaseService() ?? supabasePublic();
  if (!sb) return null;
  try {
    const { data, error } = await sb.from("site_content").select("value").eq("key", CONTENT_KEY).maybeSingle();
    if (error) return null;
    if (!data) return 0;
    return extractCount(data.value) ?? 0;
  } catch {
    return null;
  }
}

export async function GET() {
  const remote = await readSupabaseCount();
  if (remote !== null) {
    memoryCount = Math.max(memoryCount, remote);
    return NextResponse.json({ count: memoryCount }, { headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.json({ count: memoryCount }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const allowed = rateLimit(`visit:${clientIp(req)}`, 20, 60_000);
  const remote = await readSupabaseCount();
  const base = remote !== null ? Math.max(memoryCount, remote) : memoryCount;

  if (!allowed) {
    return NextResponse.json({ count: base }, { headers: { "Cache-Control": "no-store" } });
  }

  const next = base + 1;
  memoryCount = next;

  const sb = supabaseService();
  if (sb) {
    try {
      await sb.from("site_content").upsert({ key: CONTENT_KEY, value: { count: next } }, { onConflict: "key" });
    } catch {
      /* giữ memoryCount khi Supabase lỗi mạng */
    }
  }

  return NextResponse.json({ count: next }, { headers: { "Cache-Control": "no-store" } });
}
