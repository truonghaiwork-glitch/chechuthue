import type { CharId } from "./chars";

export type LeaderboardEntry = {
  id: string;
  name: string;
  score: number;
  char: CharId;
  tasted: number;
  updatedAt: string;
};

export const PLAYER_NAME_KEY = "chechut-chut-bay-player";
export const LOCAL_BOARD_KEY = "chechut-chut-bay-leaderboard";
export const MAX_NAME_LEN = 20;
export const MAX_BOARD_SIZE = 50;

/** Danh sách kỷ lục gốc đã được ghi nhận (đảm bảo không bao giờ mất khi serverless cold-start hoặc Supabase tạm gián đoạn) */
export const SEED_LEADERBOARD: LeaderboardEntry[] = [
  { id: "chin", name: "Chin", score: 74, char: "che", tasted: 12, updatedAt: "2026-12-19T09:30:00.000Z" },
  { id: "chú hải", name: "Chú Hải", score: 71, char: "che", tasted: 8, updatedAt: "2026-12-19T09:31:00.000Z" },
  { id: "thanh kiều", name: "Thanh Kiều", score: 52, char: "che", tasted: 9, updatedAt: "2026-12-19T09:32:00.000Z" },
  { id: "cua cà mau", name: "CUA CÀ MAU", score: 45, char: "chut", tasted: 3, updatedAt: "2026-12-19T09:33:00.000Z" },
  { id: "xanh sm", name: "Xanh SM", score: 44, char: "chut", tasted: 6, updatedAt: "2026-12-19T09:34:00.000Z" },
  { id: "ppop", name: "PPOP", score: 42, char: "che", tasted: 10, updatedAt: "2026-12-19T09:35:00.000Z" },
];

/** Chuẩn hoá tên hiển thị: bỏ ký tự điều khiển, gom khoảng trắng, giới hạn độ dài */
export function sanitizePlayerName(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_NAME_LEN);
}

/** Khoá định danh theo tên (không phân biệt hoa/thường) để cập nhật đúng kỷ lục của người chơi */
export function playerKey(name: string): string {
  return sanitizePlayerName(name).toLocaleLowerCase("vi-VN");
}

/** Sắp xếp giảm dần theo điểm; nếu bằng điểm thì người đạt trước xếp trên */
export function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.updatedAt.localeCompare(b.updatedAt);
  });
}

/** Gộp kỷ lục mới vào danh sách hiện có, chỉ ghi đè khi điểm mới cao hơn kỷ lục cũ của cùng tên */
export function upsertRecord(
  entries: LeaderboardEntry[],
  incoming: { name: string; score: number; char: CharId; tasted: number; updatedAt?: string }
): { entries: LeaderboardEntry[]; rank: number | null; isPersonalBest: boolean; personalBest: number } {
  const cleanName = sanitizePlayerName(incoming.name);
  const id = playerKey(cleanName);
  const safeScore = Math.max(0, Math.min(9999, Math.floor(incoming.score)));
  const safeTasted = Math.max(0, Math.min(20, Math.floor(incoming.tasted)));
  const now = incoming.updatedAt ?? new Date().toISOString();

  if (!id || safeScore <= 0) {
    const sorted = sortLeaderboard(entries).slice(0, MAX_BOARD_SIZE);
    const existingIdx = id ? sorted.findIndex((e) => e.id === id) : -1;
    return {
      entries: sorted,
      rank: existingIdx >= 0 ? existingIdx + 1 : null,
      isPersonalBest: false,
      personalBest: existingIdx >= 0 ? sorted[existingIdx].score : 0,
    };
  }

  const map = new Map<string, LeaderboardEntry>();
  for (const e of entries) {
    const k = e.id || playerKey(e.name);
    if (!k) continue;
    const prev = map.get(k);
    if (!prev || e.score > prev.score) {
      map.set(k, { ...e, id: k });
    }
  }

  const prev = map.get(id);
  let isPersonalBest = false;
  if (!prev || safeScore > prev.score) {
    isPersonalBest = true;
    map.set(id, {
      id,
      name: cleanName,
      score: safeScore,
      char: incoming.char === "che" ? "che" : "chut",
      tasted: safeTasted,
      updatedAt: now,
    });
  } else if (prev.name !== cleanName) {
    // Giữ kỷ lục cũ, cập nhật lại kiểu viết hoa/thường tên mới nhất
    map.set(id, { ...prev, name: cleanName });
  }

  const sorted = sortLeaderboard(Array.from(map.values())).slice(0, MAX_BOARD_SIZE);
  const idx = sorted.findIndex((e) => e.id === id);
  const personalBest = map.get(id)?.score ?? safeScore;

  return {
    entries: sorted,
    rank: idx >= 0 ? idx + 1 : null,
    isPersonalBest,
    personalBest,
  };
}

/** Gộp nhiều danh sách BXH, luôn giữ điểm kỷ lục cao nhất theo từng người chơi */
export function mergeLeaderboards(...lists: LeaderboardEntry[][]): LeaderboardEntry[] {
  const map = new Map<string, LeaderboardEntry>();
  for (const list of lists) {
    for (const item of list) {
      const id = item.id || playerKey(item.name);
      if (!id || item.score <= 0) continue;
      const prev = map.get(id);
      if (!prev || item.score > prev.score || (item.score === prev.score && item.updatedAt < prev.updatedAt)) {
        map.set(id, { ...item, id });
      }
    }
  }
  return sortLeaderboard(Array.from(map.values())).slice(0, MAX_BOARD_SIZE);
}

export function readLocalLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LOCAL_BOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is LeaderboardEntry =>
        !!x &&
        typeof x === "object" &&
        typeof x.name === "string" &&
        typeof x.score === "number" &&
        Number.isFinite(x.score) &&
        x.score > 0
    );
  } catch {
    return [];
  }
}

export function writeLocalLeaderboard(entries: LeaderboardEntry[]) {
  try {
    localStorage.setItem(LOCAL_BOARD_KEY, JSON.stringify(entries.slice(0, MAX_BOARD_SIZE)));
  } catch {
    /* chế độ riêng tư */
  }
}
