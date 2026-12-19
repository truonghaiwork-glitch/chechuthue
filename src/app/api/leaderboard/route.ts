// API Bảng Xếp Hạng (BXH) mini game Chút Bay — lưu vào bảng site_content (key = "chut_bay_leaderboard") trên Supabase,
// có fallback bộ nhớ cục bộ để không lỗi 500 khi Supabase tạm ngưng/offline.
import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { supabasePublic, supabaseService } from "@/lib/supabase/server";
import {
  SEED_LEADERBOARD,
  mergeLeaderboards,
  playerKey,
  sanitizePlayerName,
  sortLeaderboard,
  upsertRecord,
  type LeaderboardEntry,
} from "@/components/game/leaderboard";

const CONTENT_KEY = "chut_bay_leaderboard";

// Fallback trong tiến trình Node khi chưa cấu hình hoặc Supabase tạm ngưng/offline (khởi tạo kèm kỷ lục gốc)
let memoryEntries: LeaderboardEntry[] = [...SEED_LEADERBOARD];

function parseEntries(val: unknown): LeaderboardEntry[] {
  if (!val || typeof val !== "object") return [];
  const raw = (val as { entries?: unknown }).entries;
  if (!Array.isArray(raw)) return [];
  const list: LeaderboardEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const name = typeof o.name === "string" ? sanitizePlayerName(o.name) : "";
    const score = typeof o.score === "number" && Number.isFinite(o.score) ? Math.floor(o.score) : 0;
    if (!name || score <= 0 || score > 9999) continue;
    const char = o.char === "che" ? "che" : "chut";
    const tasted = typeof o.tasted === "number" && Number.isFinite(o.tasted) ? Math.max(0, Math.min(20, Math.floor(o.tasted))) : 0;
    const updatedAt = typeof o.updatedAt === "string" && o.updatedAt ? o.updatedAt : new Date().toISOString();
    list.push({ id: playerKey(name), name, score, char, tasted, updatedAt });
  }
  return sortLeaderboard(list);
}

async function readSupabaseEntries(): Promise<LeaderboardEntry[] | null> {
  const sb = supabaseService() ?? supabasePublic();
  if (!sb) return null;
  try {
    const { data, error } = await sb.from("site_content").select("value").eq("key", CONTENT_KEY).maybeSingle();
    if (error) return null;
    if (!data) return [];
    return parseEntries(data.value);
  } catch {
    return null;
  }
}

export async function GET() {
  const remote = await readSupabaseEntries();
  if (remote !== null) {
    memoryEntries = mergeLeaderboards(remote, SEED_LEADERBOARD);
    return NextResponse.json(
      { entries: memoryEntries, persisted: true },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
  memoryEntries = mergeLeaderboards(memoryEntries, SEED_LEADERBOARD);
  return NextResponse.json(
    { entries: memoryEntries, persisted: false },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: Request) {
  const allowed = rateLimit(`leaderboard:${clientIp(req)}`, 30, 60_000);
  if (!allowed) {
    return NextResponse.json(
      { error: "Bạn gửi điểm hơi nhanh, thử lại sau ít giây nhé.", entries: memoryEntries.slice(0, 30) },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const raw = body as Record<string, unknown>;
  const name = typeof raw.name === "string" ? sanitizePlayerName(raw.name) : "";
  const score = typeof raw.score === "number" && Number.isFinite(raw.score) ? Math.floor(raw.score) : -1;
  const char = raw.char === "che" ? "che" : "chut";
  const tasted = typeof raw.tasted === "number" && Number.isFinite(raw.tasted) ? Math.max(0, Math.min(20, Math.floor(raw.tasted))) : 0;

  if (!name) {
    return NextResponse.json({ error: "Vui lòng nhập tên của bạn." }, { status: 400 });
  }
  if (score <= 0 || score > 9999) {
    return NextResponse.json({ error: "Điểm số chưa hợp lệ để lên BXH." }, { status: 400 });
  }

  const remote = await readSupabaseEntries();
  const base = remote !== null ? mergeLeaderboards(remote, SEED_LEADERBOARD) : mergeLeaderboards(memoryEntries, SEED_LEADERBOARD);
  const result = upsertRecord(base, { name, score, char, tasted });
  memoryEntries = result.entries;

  let persisted = false;
  const sb = supabaseService();
  if (sb) {
    try {
      const { error } = await sb.from("site_content").upsert(
        { key: CONTENT_KEY, value: { entries: memoryEntries } },
        { onConflict: "key" }
      );
      if (!error) persisted = true;
    } catch {
      /* giữ memoryEntries khi Supabase lỗi mạng */
    }
  }

  return NextResponse.json(
    {
      entries: memoryEntries,
      rank: result.rank,
      isPersonalBest: result.isPersonalBest,
      personalBest: result.personalBest,
      persisted,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
