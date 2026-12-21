"use client";
// Mini game "Chút Bay": người chơi chọn nhân vật Bé Chè hoặc Bé Chút trước khi bay qua các cặp cột tre,
// thu thập trọn bộ 20 chén chè Huế khác nhau (+2đ), Mẹt Chút (+5đ) và Ly Chút bật Khiên (đỡ 1 lần va chạm).
// Chạm màn hình / chuột / Space / ↑ để vỗ cánh; ← / → ở màn chờ để đổi nhanh nhân vật.
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { IconClose, IconTrophy } from "@/components/ui/Icons";
import { sound } from "@/lib/sound";
import { CHAR_EVENT, CHAR_IDS, CHAR_KEY, CHARS, type CharId } from "./chars";
import LeaderboardModal from "./LeaderboardModal";
import {
  MAX_NAME_LEN,
  PLAYER_NAME_KEY,
  SEED_LEADERBOARD,
  mergeLeaderboards,
  playerKey,
  readLocalLeaderboard,
  sanitizePlayerName,
  upsertRecord,
  writeLocalLeaderboard,
  type LeaderboardEntry,
} from "./leaderboard";

const W = 360;
const H = 640;
const GROUND = 56; // dải đất gạch Huế dưới cùng
const GRAVITY = 1500;
const FLAP = -440;
const MAX_FALL = 620;
const POLE_W = 64;
const GAP_START = 180; // khe hở ban đầu, hẹp dần tới GAP_MIN
const GAP_MIN = 142;
const SPACING = 216; // khoảng cách giữa hai cặp cột
const SPEED_START = 150;
const SPEED_MAX = 230;
const BIRD_X = 104;
const HIT_R = 17; // bán kính va chạm cột (nhỏ hơn hình vẽ cho cảm giác công bằng)
const PICKUP_R = 30; // bán kính ăn vật phẩm rộng rãi
const SPRITE = 76; // cỡ vẽ nhân vật khi đang bay
const SPRITE_READY = 184; // cỡ vẽ nhân vật to rõ ở màn hình đầu tiên, lấp khoảng trống giữa tiêu đề và cụm chọn nhân vật
const READY_Y = H * 0.4; // tâm khoảng trống giữa tiêu đề CHÚT BAY (~17%) và cụm nhập tên + chọn nhân vật (~62%)
const DAY_NIGHT_SPAN = 10; // mỗi 10 điểm chuyển sang cảnh kế tiếp trong vòng một ngày (xem SKY)
const LEGACY_BEST_KEY = "chechut-chut-bay-best";
let visitBest = 0;

type Phase = "ready" | "play" | "over";
type ItemKind = "bowl" | "cup" | "met";
type Pole = { x: number; gapY: number; gap: number; passed: boolean };
type Collectible = { x: number; baseY: number; kind: ItemKind; bowlIdx: number; seed: number; taken: boolean };
type FloatText = { x: number; y: number; text: string; color: string; age: number; life: number };
type Spark = { x: number; y: number; vx: number; vy: number; r: number; color: string; age: number; life: number };
type ScorePulse = { age: number; life: number; big: boolean };

type Pose = "up" | "glide" | "fall" | "dizzy";
const POSES: Pose[] = ["up", "glide", "fall", "dizzy"];
const charSrc = (id: CharId, p: Pose | "icon") => `/images/game/${CHARS[id].prefix}-${p}.webp?v=2`;

// Đủ 20 chén chè đặc trưng của Chè Chút (4 dòng × 5 món)
const BOWLS = [
  { slug: "dau-van", label: "Chè Đậu Ván" },
  { slug: "dau-ngu", label: "Chè Đậu Ngự" },
  { slug: "bot-loc-heo-quay", label: "Bột Lọc Heo Quay" },
  { slug: "hat-ke", label: "Chè Hạt Kê" },
  { slug: "bot-loc-dau-xanh", label: "Chè Bột Lọc Dừa" },
  { slug: "dau-do", label: "Chè Đậu Đỏ" },
  { slug: "dau-den", label: "Chè Đậu Đen" },
  { slug: "dau-xanh", label: "Chè Đậu Xanh" },
  { slug: "khoai-tia", label: "Chè Khoai Tía" },
  { slug: "khoai-mon", label: "Chè Khoai Môn" },
  { slug: "bap-con-hen", label: "Chè Bắp Cồn Hến" },
  { slug: "nhan-nhuc", label: "Chè Nhãn Nhục" },
  { slug: "hat-sen-long-nhan", label: "Sen Long Nhãn" },
  { slug: "dau-xanh-danh", label: "Đậu Xanh Đánh" },
  { slug: "hat-sen", label: "Chè Hạt Sen" },
  { slug: "trai-cay", label: "Trái Cây Dầm" },
  { slug: "suong-sao", label: "Thạch Sương Sáo" },
  { slug: "buoi", label: "Chè Bưởi" },
  { slug: "hoa-cau", label: "Chè Hoa Cau" },
  { slug: "chuoi", label: "Chè Chuối" },
] as const;

const IMG = {
  cup: "/images/game/item-cup.webp?v=2",
  met: "/images/game/item-met.webp?v=2",
  bg: "/images/game/bg.webp",
  bgNight: "/images/game/bg-night.webp",
  bgDawn: "/images/game/bg-dawn.webp",
  bgNoon: "/images/game/bg-noon.webp",
} as const;

// vòng một ngày bên sông Hương: hoàng hôn cam → đêm trăng → bình minh hồng tím → trưa trời xanh → lặp lại
const SKY = ["bg", "bgNight", "bgDawn", "bgNoon"] as const;
const SKY_LABEL: { text: string; color: string; burst: string[] }[] = [
  { text: "☀ Hoàng hôn Huế!", color: "#FFC93C", burst: ["#FFC93C", "#DD5323", "#FFF4DC"] },
  { text: "★ Đêm trăng Huế!", color: "#8CF4FF", burst: ["#8CF4FF", "#FFC93C", "#FFF4DC"] },
  { text: "✿ Bình minh Huế!", color: "#FFC2DA", burst: ["#FFC2DA", "#C9B6F2", "#FFF4DC"] },
  { text: "☁ Trưa trong xanh!", color: "#FFFFFF", burst: ["#7CD3FF", "#FFFFFF", "#FFC93C"] },
];

const ITEM_SIZE: Record<ItemKind, number> = {
  bowl: 44,
  cup: 48,
  met: 50,
};

function loadImages() {
  const out = {} as Record<keyof typeof IMG, HTMLImageElement>;
  (Object.keys(IMG) as (keyof typeof IMG)[]).forEach((k) => {
    const im = new window.Image();
    im.decoding = "async";
    im.src = IMG[k];
    out[k] = im;
  });
  return out;
}

function loadBowls() {
  return BOWLS.map((b) => {
    const im = new window.Image();
    im.decoding = "async";
    im.src = `/images/game/bowls/${b.slug}.webp`;
    return im;
  });
}

function loadChars() {
  const out = {} as Record<CharId, Record<Pose, HTMLImageElement>>;
  CHAR_IDS.forEach((id) => {
    out[id] = {} as Record<Pose, HTMLImageElement>;
    POSES.forEach((p) => {
      const im = new window.Image();
      im.decoding = "async";
      im.src = charSrc(id, p);
      out[id][p] = im;
    });
  });
  return out;
}

function shuffledIndices(n: number) {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const ready = (im?: HTMLImageElement) => !!im && im.complete && im.naturalWidth > 0;

export default function ChutBay({ onClose }: { onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [scoreHit, setScoreHit] = useState<{ seq: number; delta: number }>({ seq: 0, delta: 0 });
  const [best, setBest] = useState(() => visitBest);
  const [isNewBest, setIsNewBest] = useState(false);
  const [hasShield, setHasShield] = useState(false);
  const [tastedIds, setTastedIds] = useState<number[]>([]);
  const [char, setChar] = useState<CharId>("chut");
  const [playerName, setPlayerName] = useState("");
  const [board, setBoard] = useState<LeaderboardEntry[]>(() => SEED_LEADERBOARD);
  const [boardLoading, setBoardLoading] = useState(true);
  const [showBoard, setShowBoard] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [myRank, setMyRank] = useState<number | null>(null);
  // bắt buộc nhập tên trước khi bay: tăng seq mỗi lần chạm khi chưa có tên để ô tên rung + hiện nhắc
  const [nameNudge, setNameNudge] = useState(0);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const charRef = useRef<CharId>("chut");
  const playerNameRef = useRef("");
  const boardRef = useRef<LeaderboardEntry[]>(SEED_LEADERBOARD);
  const showBoardRef = useRef(false);
  const bestRef = useRef(visitBest);
  const onGameOverRef = useRef<(finalScore: number, usedChar: CharId, tastedCount: number) => void>(() => {});
  const pickAtRef = useRef<number>(-10);
  const phaseRef = useRef<Phase>("ready");
  const flapRef = useRef<() => void>(() => {});
  const restartRef = useRef<() => void>(() => {});
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    boardRef.current = board;
  }, [board]);

  useEffect(() => {
    showBoardRef.current = showBoard;
  }, [showBoard]);

  useEffect(() => {
    bestRef.current = best;
  }, [best]);

  const updatePlayerName = useCallback((nextRaw: string) => {
    const trimmed = nextRaw.slice(0, MAX_NAME_LEN);
    setPlayerName(trimmed);
    playerNameRef.current = trimmed;
    try {
      localStorage.setItem(PLAYER_NAME_KEY, trimmed);
    } catch {
      /* chế độ riêng tư */
    }
    const key = playerKey(trimmed);
    if (key) {
      const idx = boardRef.current.findIndex((e) => e.id === key);
      if (idx >= 0) {
        const rec = boardRef.current[idx].score;
        setMyRank(idx + 1);
        setBest(rec);
        bestRef.current = rec;
        return;
      }
      // Đổi sang tên mới chưa có trên BXH → reset kỷ lục cá nhân về 0 (không giữ nhầm điểm của người chơi trước)
      setMyRank(null);
      setBest(0);
      bestRef.current = 0;
      return;
    }
    setMyRank(null);
    setBest(visitBest);
    bestRef.current = visitBest;
  }, []);

  const refreshBoard = useCallback(async () => {
    setBoardLoading(true);
    try {
      const res = await fetch("/api/leaderboard", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { entries?: LeaderboardEntry[]; persisted?: boolean };
        if (Array.isArray(data.entries)) {
          // Nếu Supabase đang hoạt động (persisted=true): lấy danh sách chuẩn từ server (kèm kỷ lục gốc).
          // Nếu server chỉ chạy bộ nhớ tạm (persisted=false): gộp thêm cache localStorage để không mất điểm khi redeploy/cold-start.
          const synced = data.persisted
            ? mergeLeaderboards(data.entries, SEED_LEADERBOARD)
            : mergeLeaderboards(data.entries, readLocalLeaderboard(), SEED_LEADERBOARD);
          boardRef.current = synced;
          setBoard(synced);
          writeLocalLeaderboard(synced);
          const key = playerKey(playerNameRef.current);
          if (key) {
            const idx = synced.findIndex((e) => e.id === key);
            if (idx >= 0) {
              const rec = synced[idx].score;
              setMyRank(idx + 1);
              setBest(rec);
              bestRef.current = rec;
            } else {
              setMyRank(null);
              setBest(0);
              bestRef.current = 0;
            }
          }
        }
      }
    } catch {
      /* giữ dữ liệu local + kỷ lục gốc khi offline */
    } finally {
      setBoardLoading(false);
    }
  }, []);

  const submitScore = useCallback(
    async (rawName: string, finalScore: number, usedChar: CharId, tastedCount: number) => {
      const cleanName = sanitizePlayerName(rawName);
      if (!cleanName || finalScore <= 0) return;

      setPlayerName(cleanName);
      playerNameRef.current = cleanName;
      try {
        localStorage.setItem(PLAYER_NAME_KEY, cleanName);
      } catch {
        /* chế độ riêng tư */
      }

      // Cập nhật ngay ở client để hiển thị hạng tức thì
      const optimistic = upsertRecord(boardRef.current, {
        name: cleanName,
        score: finalScore,
        char: usedChar,
        tasted: tastedCount,
      });
      boardRef.current = optimistic.entries;
      setBoard(optimistic.entries);
      writeLocalLeaderboard(optimistic.entries);
      setMyRank(optimistic.rank);
      setBest(optimistic.personalBest);
      bestRef.current = optimistic.personalBest;
      setIsNewBest(optimistic.isPersonalBest);
      setSaveState("saving");

      try {
        const res = await fetch("/api/leaderboard", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: cleanName,
            score: finalScore,
            char: usedChar,
            tasted: tastedCount,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            entries?: LeaderboardEntry[];
            rank?: number | null;
            isPersonalBest?: boolean;
            personalBest?: number;
            persisted?: boolean;
          };
          if (Array.isArray(data.entries)) {
            const synced = data.persisted
              ? mergeLeaderboards(data.entries, SEED_LEADERBOARD)
              : mergeLeaderboards(data.entries, optimistic.entries, SEED_LEADERBOARD);
            boardRef.current = synced;
            setBoard(synced);
            writeLocalLeaderboard(synced);
            const idx = synced.findIndex((e) => e.id === playerKey(cleanName));
            setMyRank(idx >= 0 ? idx + 1 : data.rank ?? optimistic.rank);
            if (idx >= 0) {
              setBest(synced[idx].score);
              bestRef.current = synced[idx].score;
            }
          } else if (typeof data.rank === "number") {
            setMyRank(data.rank);
          }
          if (typeof data.isPersonalBest === "boolean") {
            setIsNewBest(data.isPersonalBest);
          }
        }
      } catch {
        /* giữ bản lưu cục bộ khi mất mạng */
      } finally {
        setSaveState("saved");
      }
    },
    []
  );

  useEffect(() => {
    onGameOverRef.current = (finalScore, usedChar, tastedCount) => {
      const cleanName = sanitizePlayerName(playerNameRef.current);
      if (cleanName && finalScore > 0) {
        void submitScore(cleanName, finalScore, usedChar, tastedCount);
      } else {
        setSaveState("idle");
      }
    };
  }, [submitScore]);

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_BEST_KEY);
      const saved = localStorage.getItem(CHAR_KEY) as CharId | null;
      if (saved && saved in CHARS) {
        setChar(saved);
        charRef.current = saved;
      }
      const savedName = localStorage.getItem(PLAYER_NAME_KEY);
      if (savedName) {
        const clean = savedName.slice(0, MAX_NAME_LEN);
        setPlayerName(clean);
        playerNameRef.current = clean;
      }
      const localEntries = mergeLeaderboards(readLocalLeaderboard(), SEED_LEADERBOARD);
      boardRef.current = localEntries;
      setBoard(localEntries);
      const key = playerKey(savedName ?? "");
      if (key) {
        const idx = localEntries.findIndex((e) => e.id === key);
        if (idx >= 0) {
          setMyRank(idx + 1);
          setBest(localEntries[idx].score);
          bestRef.current = localEntries[idx].score;
        }
      }
    } catch {
      /* chế độ riêng tư */
    }
    void refreshBoard();
  }, [refreshBoard]);

  const pickChar = useCallback((id: CharId) => {
    sound.unlock();
    sound.suppressTick(160);
    setChar(id);
    charRef.current = id;
    pickAtRef.current = performance.now();
    sound.play("pop");
    try {
      localStorage.setItem(CHAR_KEY, id);
      window.dispatchEvent(new CustomEvent<CharId>(CHAR_EVENT, { detail: id }));
    } catch {
      /* chế độ riêng tư */
    }
    panel.current?.focus({ preventScroll: true });
  }, []);

  // ---- vòng lặp game ----
  useEffect(() => {
    const cv = canvas.current!;
    const ctx = (cv.getContext("2d", { alpha: false }) ?? cv.getContext("2d"))!;
    const imgs = loadImages();
    const bowlImgs = loadBowls();
    const chars = loadChars();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Cache gradient cột tre & hào quang vật phẩm/khiên 1 lần khi khởi tạo để tránh cấp phát GPU mỗi frame trên mobile
    const poleGrad = ctx.createLinearGradient(0, 0, POLE_W, 0);
    poleGrad.addColorStop(0, "#245A33");
    poleGrad.addColorStop(0.35, "#54A463");
    poleGrad.addColorStop(0.62, "#3B8049");
    poleGrad.addColorStop(1, "#1D4628");

    const makeHaloSprite = (inner: string, outer: string, sz = 72) => {
      const off = document.createElement("canvas");
      off.width = sz;
      off.height = sz;
      const octx = off.getContext("2d");
      if (octx) {
        const half = sz / 2;
        const g = octx.createRadialGradient(half, half, 4, half, half, half);
        g.addColorStop(0, inner);
        g.addColorStop(1, outer);
        octx.fillStyle = g;
        octx.beginPath();
        octx.arc(half, half, half, 0, Math.PI * 2);
        octx.fill();
      }
      return off;
    };

    const haloSprites: Record<ItemKind, HTMLCanvasElement> = {
      bowl: makeHaloSprite("rgba(255, 244, 220, 0.7)", "rgba(255, 201, 60, 0)"),
      cup: makeHaloSprite("rgba(140, 244, 255, 0.65)", "rgba(140, 244, 255, 0)"),
      met: makeHaloSprite("rgba(255, 201, 60, 0.75)", "rgba(255, 201, 60, 0)"),
    };

    const shieldSprite = (() => {
      const sz = 112;
      const off = document.createElement("canvas");
      off.width = sz;
      off.height = sz;
      const octx = off.getContext("2d");
      if (octx) {
        const half = sz / 2;
        const r = half - 3;
        const sg = octx.createRadialGradient(half, half, r * 0.35, half, half, r);
        sg.addColorStop(0, "rgba(140, 244, 255, 0.06)");
        sg.addColorStop(0.75, "rgba(110, 232, 248, 0.26)");
        sg.addColorStop(1, "rgba(180, 250, 255, 0.55)");
        octx.fillStyle = sg;
        octx.beginPath();
        octx.arc(half, half, r, 0, Math.PI * 2);
        octx.fill();
        octx.lineWidth = 2.4;
        octx.strokeStyle = "rgba(220, 252, 255, 0.92)";
        octx.stroke();
      }
      return off;
    })();

    const compact = <T,>(arr: T[], keep: (item: T) => boolean) => {
      let w = 0;
      for (let i = 0; i < arr.length; i++) {
        if (keep(arr[i])) arr[w++] = arr[i];
      }
      arr.length = w;
    };

    const s = {
      phase: "ready" as Phase,
      x: W * 0.5,
      y: READY_Y,
      size: SPRITE_READY,
      vy: 0,
      t: 0,
      bgX: 0,
      groundX: 0,
      skyFrom: 0, // chỉ số cảnh trong SKY đang mờ dần
      skyTo: 0, // chỉ số cảnh đang hiện lên
      skyMix: 1, // 0 → 1: độ hiện của skyTo
      poles: [] as Pole[],
      polesSpawned: 0,
      items: [] as Collectible[],
      bowlBag: shuffledIndices(BOWLS.length),
      tastedSet: new Set<number>(),
      floats: [] as FloatText[],
      sparks: [] as Spark[],
      pulses: [] as ScorePulse[],
      shield: false,
      invulnUntil: -1,
      score: 0,
      scoreSeq: 0,
      speed: SPEED_START,
      overAt: 0,
      landed: false,
      cheerAt: -1,
      flapAt: -1,
    };

    // rung điện thoại (Android/Chrome; iPhone Safari không hỗ trợ Vibration API nên bỏ qua êm)
    const buzz = (pattern: number | number[]) => {
      try {
        navigator.vibrate?.(pattern);
      } catch {
        /* trình duyệt chặn rung */
      }
    };

    const nextBowlIdx = () => {
      if (s.bowlBag.length === 0) s.bowlBag = shuffledIndices(BOWLS.length);
      return s.bowlBag.pop()!;
    };

    const addFloat = (x: number, y: number, text: string, color: string) => {
      const clampedX = Math.max(92, Math.min(W - 92, x));
      s.floats.push({ x: clampedX, y, text, color, age: 0, life: 0.95 });
    };

    const addBurst = (x: number, y: number, colors: string[], count = 10) => {
      if (reduce) return;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const spd = 65 + Math.random() * 95;
        s.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 25,
          r: 2.5 + Math.random() * 2.5,
          color: colors[i % colors.length],
          age: 0,
          life: 0.45 + Math.random() * 0.25,
        });
      }
    };

    // Cộng điểm thực đồng bộ ngay lập tức lên bộ đếm phía trên kèm hiệu ứng nảy + hào quang + cột mốc ngày/đêm
    const awardScore = (delta: number) => {
      const prevBand = Math.floor(s.score / DAY_NIGHT_SPAN);
      s.score += delta;
      const nextBand = Math.floor(s.score / DAY_NIGHT_SPAN);
      s.scoreSeq += 1;
      setScore(s.score);
      setScoreHit({ seq: s.scoreSeq, delta });
      if (!reduce) {
        s.pulses.push({ age: 0, life: 0.44, big: delta >= 2 });
        if (delta >= 2) {
          addBurst(
            W * 0.5,
            34,
            delta >= 5 ? ["#FFC93C", "#C8102E", "#FFF4DC"] : ["#FFC93C", "#FFF4DC", "#DD5323"],
            delta >= 5 ? 12 : 7
          );
        }
      }
      if (nextBand > prevBand) {
        const scene = SKY_LABEL[nextBand % SKY.length];
        addFloat(W * 0.5, 92, scene.text, scene.color);
        addBurst(W * 0.5, 86, scene.burst, 12);
      }
    };

    const gapFor = (n: number) => Math.max(GAP_MIN, GAP_START - n * 1.6);
    const newPole = (x: number): Pole => {
      const gap = gapFor(s.polesSpawned);
      const top = 74;
      const bottom = H - GROUND - 74;
      return { x, gap, gapY: top + gap / 2 + Math.random() * (bottom - top - gap), passed: false };
    };

    // Sinh vật phẩm ở hành lang trống giữa 2 cặp cột tre (xoay vòng đủ 20 chén chè + Khiên Ly Chút + Mẹt Chút)
    const maybeSpawnItem = (prevPole: Pole, nextPole: Pole) => {
      const idx = s.polesSpawned;
      if (idx > 2 && Math.random() > 0.72) return;
      const midX = (prevPole.x + POLE_W + nextPole.x) / 2;
      const midY = (prevPole.gapY + nextPole.gapY) / 2 + (Math.random() - 0.5) * 68;
      const safeY = Math.max(96, Math.min(H - GROUND - 96, midY));

      let kind: ItemKind = "bowl";
      const r = Math.random();
      if (idx === 2) {
        kind = r < 0.65 ? "bowl" : "cup";
      } else if (idx >= 4 && r > 0.83) {
        kind = "met";
      } else if (!s.shield && r > 0.6) {
        kind = "cup";
      } else if (s.shield && r > 0.76) {
        kind = "cup";
      }

      const bowlIdx = kind === "bowl" ? nextBowlIdx() : 0;
      s.items.push({ x: midX, baseY: safeY, kind, bowlIdx, seed: Math.random() * Math.PI * 2, taken: false });
    };

    const spawnNextPole = (x: number) => {
      const prev = s.poles[s.poles.length - 1];
      const p = newPole(x);
      s.poles.push(p);
      s.polesSpawned += 1;
      if (prev) maybeSpawnItem(prev, p);
    };

    const reset = () => {
      s.phase = "ready";
      phaseRef.current = "ready";
      s.x = W * 0.5;
      s.y = READY_Y;
      s.size = SPRITE_READY;
      s.vy = 0;
      s.poles = [];
      s.polesSpawned = 0;
      s.items = [];
      s.bowlBag = shuffledIndices(BOWLS.length);
      s.tastedSet.clear();
      s.floats = [];
      s.sparks = [];
      s.pulses = [];
      s.shield = false;
      s.invulnUntil = -1;
      s.score = 0;
      s.speed = SPEED_START;
      s.skyFrom = 0;
      s.skyTo = 0;
      s.skyMix = 1;
      s.cheerAt = -1;
      setScore(0);
      setScoreHit({ seq: 0, delta: 0 });
      setHasShield(false);
      setTastedIds([]);
      setIsNewBest(false);
      setSaveState("idle");
      setPhase("ready");
    };

    const breakShield = (bounceVy: number) => {
      s.shield = false;
      s.invulnUntil = s.t + 1.15;
      s.vy = bounceVy;
      setHasShield(false);
      buzz(35);
      sound.play("shieldBreak");
      addFloat(s.x, s.y - 28, "Khiên đỡ", "#7CEEFF");
      addBurst(s.x, s.y, ["#7CEEFF", "#FFFFFF", "#FFC93C"], 14);
    };

    const die = () => {
      if (s.phase !== "play") return;
      s.phase = "over";
      phaseRef.current = "over";
      s.overAt = s.t;
      s.shield = false;
      setScore(s.score);
      setHasShield(false);
      setTastedIds(Array.from(s.tastedSet));
      // ngã: rung mạnh 2 nhịp; nếu đã chạm đất ngay (đâm xuống đất) thì không rung thêm khi rơi
      s.landed = s.y >= H - GROUND - HIT_R - 5;
      buzz(s.landed ? [120, 60, 180] : [90, 50, 90]);
      let beatRecord = false;
      if (s.score > bestRef.current) {
        if (!sanitizePlayerName(playerNameRef.current)) {
          visitBest = Math.max(visitBest, s.score);
        }
        bestRef.current = s.score;
        setBest(s.score);
        setIsNewBest(true);
        beatRecord = true;
      }
      // tiếng té riêng từng nhân vật; đâm cột giữa trời thì thêm tiếng còi rơi, chạm đất sẽ "bịch"
      const isChe = charRef.current === "che";
      sound.play(isChe ? "hitChe" : "hitChut");
      if (s.landed) sound.play("thud");
      else sound.play(isChe ? "fallChe" : "fallChut");
      // phá kỷ lục: nhạc mừng vang lên sau tiếng té một nhịp
      s.cheerAt = beatRecord && s.score > 0 ? s.t + 0.85 : -1;
      setPhase("over");
      onGameOverRef.current(s.score, charRef.current, s.tastedSet.size);
    };

    restartRef.current = () => {
      sound.unlock();
      sound.suppressTick(160);
      reset();
    };

    flapRef.current = () => {
      sound.unlock();
      sound.suppressTick(160);
      if (s.phase === "over") {
        if (s.t - s.overAt > 0.5) reset();
        return;
      }
      if (s.phase === "ready") {
        // chưa nhập tên thì chưa cho bay: nhắc + đưa con trỏ vào ô tên
        if (!sanitizePlayerName(playerNameRef.current)) {
          setNameNudge((n) => n + 1);
          buzz(40);
          nameInputRef.current?.focus({ preventScroll: true });
          return;
        }
        s.phase = "play";
        phaseRef.current = "play";
        setPhase("play");
        s.poles = [];
        s.polesSpawned = 0;
        spawnNextPole(W + 64);
        spawnNextPole(W + 64 + SPACING);
      }
      s.vy = FLAP;
      s.flapAt = s.t;
      sound.play(charRef.current === "che" ? "flapChe" : "flapChut");
    };

    const collectItem = (it: Collectible, iy: number) => {
      it.taken = true;
      if (it.kind === "bowl") {
        s.tastedSet.add(it.bowlIdx);
        awardScore(2);
        sound.play("pickup");
        const dish = BOWLS[it.bowlIdx];
        addFloat(it.x, iy - 12, `+2 ${dish.label}`, "#FFC93C");
        addBurst(it.x, iy, ["#FFC93C", "#FFF4DC", "#DD5323"], 10);
      } else if (it.kind === "met") {
        awardScore(5);
        sound.play("jackpot");
        addFloat(it.x, iy - 14, "Mẹt Chút +5", "#FFC93C");
        addBurst(it.x, iy, ["#FFC93C", "#C8102E", "#A874D8", "#54A463"], 16);
      } else {
        // Ly Chút bật Khiên (nếu đang có sẵn Khiên thì thưởng +3 điểm)
        if (!s.shield) {
          s.shield = true;
          setHasShield(true);
          sound.play("shield");
          addFloat(it.x, iy - 12, "Khiên", "#8CF4FF");
        } else {
          awardScore(3);
          sound.play("pickup");
          addFloat(it.x, iy - 12, "Khiên +3", "#8CF4FF");
        }
        addBurst(it.x, iy, ["#7CEEFF", "#FFF4DC", "#40C9E0"], 12);
      }
    };

    const step = (dt: number) => {
      s.t += dt;
      // đổi cảnh nền: xong lượt chuyển trước mới chuyển tiếp sang cảnh kế (không nhảy cóc khi ăn nhiều điểm liền)
      const targetSky = Math.floor(s.score / DAY_NIGHT_SPAN) % SKY.length;
      if (s.skyMix >= 1 && s.skyTo !== targetSky) {
        s.skyFrom = s.skyTo;
        s.skyTo = (s.skyTo + 1) % SKY.length;
        s.skyMix = reduce ? 1 : 0;
      } else if (s.skyMix < 1) {
        s.skyMix = Math.min(1, s.skyMix + dt * 0.65);
      }

      if (s.floats.length) {
        for (let i = 0; i < s.floats.length; i++) {
          s.floats[i].age += dt;
          s.floats[i].y -= 42 * dt;
        }
        compact(s.floats, (f) => f.age < f.life);
      }

      if (s.sparks.length) {
        for (let i = 0; i < s.sparks.length; i++) {
          const sp = s.sparks[i];
          sp.age += dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vy += 180 * dt;
        }
        compact(s.sparks, (sp) => sp.age < sp.life);
      }

      if (s.pulses.length) {
        for (let i = 0; i < s.pulses.length; i++) s.pulses[i].age += dt;
        compact(s.pulses, (pl) => pl.age < pl.life);
      }

      if (s.phase === "ready") {
        s.x = W * 0.5;
        s.size = SPRITE_READY;
        const sincePick = (performance.now() - pickAtRef.current) / 1000;
        const hop = !reduce && sincePick >= 0 && sincePick < 0.32 ? -Math.sin((sincePick / 0.32) * Math.PI) * 14 : 0;
        s.y = READY_Y + (reduce ? 0 : Math.sin(s.t * 3.2) * 7) + hop;
        if (!reduce) {
          s.bgX -= 14 * dt;
          s.groundX -= SPEED_START * 0.6 * dt;
        }
        return;
      }
      if (s.phase === "over") {
        if (s.y < H - GROUND - HIT_R - 4) {
          s.vy = Math.min(s.vy + GRAVITY * dt, MAX_FALL);
          s.y = Math.min(s.y + s.vy * dt, H - GROUND - HIT_R - 4);
        } else if (!s.landed) {
          // đâm cột rồi rơi xuống chạm đất: rung thêm một cú "bịch"
          s.landed = true;
          buzz(160);
          sound.play("thud");
        }
        if (s.cheerAt > 0 && s.t >= s.cheerAt) {
          s.cheerAt = -1;
          sound.play("success");
        }
        return;
      }

      if (Math.abs(s.x - BIRD_X) > 0.4) {
        s.x += (BIRD_X - s.x) * Math.min(1, dt * 6.5);
      } else {
        s.x = BIRD_X;
      }
      if (Math.abs(s.size - SPRITE) > 0.4) {
        s.size += (SPRITE - s.size) * Math.min(1, dt * 7);
      } else {
        s.size = SPRITE;
      }

      s.speed = Math.min(SPEED_MAX, SPEED_START + s.polesSpawned * 2.4);
      s.vy = Math.min(s.vy + GRAVITY * dt, MAX_FALL);
      s.y += s.vy * dt;
      if (!reduce) s.bgX -= s.speed * 0.12 * dt;
      s.groundX -= s.speed * dt;

      for (const p of s.poles) {
        p.x -= s.speed * dt;
        if (!p.passed && p.x + POLE_W < s.x - HIT_R) {
          p.passed = true;
          awardScore(1);
          sound.play("score");
        }
      }
      if (s.poles.length && s.poles[0].x < -POLE_W - 14) s.poles.shift();
      const last = s.poles[s.poles.length - 1];
      if (last && last.x < W + 64 - SPACING) spawnNextPole(last.x + SPACING);

      for (const it of s.items) {
        it.x -= s.speed * dt;
        if (it.taken) continue;
        const iy = it.baseY + (reduce ? 0 : Math.sin(s.t * 4.2 + it.seed) * 7);
        const r = PICKUP_R + (it.kind === "met" ? 4 : 0);
        if ((s.x - it.x) ** 2 + (s.y - iy) ** 2 <= r * r) {
          collectItem(it, iy);
        }
      }
      if (s.items.length) compact(s.items, (it) => !it.taken && it.x > -70);

      if (s.y - HIT_R < 0) {
        s.y = HIT_R;
        s.vy = 0;
      }
      if (s.y + HIT_R >= H - GROUND) {
        if (s.shield) {
          s.y = H - GROUND - HIT_R - 8;
          breakShield(FLAP * 0.92);
          return;
        }
        if (s.t < s.invulnUntil) {
          s.y = H - GROUND - HIT_R - 4;
          s.vy = FLAP * 0.7;
          return;
        }
        s.y = H - GROUND - HIT_R - 4;
        die();
        return;
      }

      if (s.t < s.invulnUntil) return;

      for (const p of s.poles) {
        const rects = [
          [p.x, -10, POLE_W, p.gapY - p.gap / 2 + 10],
          [p.x, p.gapY + p.gap / 2, POLE_W, H],
        ];
        for (const [rx, ry, rw, rh] of rects) {
          const cx = Math.max(rx, Math.min(s.x, rx + rw));
          const cy = Math.max(ry, Math.min(s.y, ry + rh));
          if ((s.x - cx) ** 2 + (s.y - cy) ** 2 < HIT_R * HIT_R) {
            if (s.shield) {
              breakShield(Math.min(s.vy, FLAP * 0.65));
              return;
            }
            die();
            return;
          }
        }
      }
    };

    // ---- vẽ ----
    const drawTiledBg = (im: HTMLImageElement, alpha: number) => {
      if (alpha <= 0.005) return;
      const h = H - GROUND + 4;
      const w = (im.naturalWidth / im.naturalHeight) * h;
      let x = s.bgX % (w * 2);
      if (x > 0) x -= w * 2;
      ctx.save();
      ctx.globalAlpha = alpha;
      for (; x < W; x += w * 2) {
        ctx.drawImage(im, x, 0, w, h);
        ctx.save();
        ctx.translate(x + w * 2, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(im, 0, 0, w, h);
        ctx.restore();
      }
      ctx.restore();
    };

    const drawBg = () => {
      if (ready(imgs.bg)) {
        const from = imgs[SKY[s.skyFrom]];
        const to = imgs[SKY[s.skyTo]];
        const base = ready(from) ? from : imgs.bg;
        if (s.skyMix < 0.995 || !ready(to)) drawTiledBg(base, 1);
        if (ready(to)) drawTiledBg(to, s.skyMix);
      } else {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, "#FFC93C");
        g.addColorStop(1, "#F8E4C8");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
    };

    const drawPole = (x: number, y0: number, y1: number, capAtBottom: boolean) => {
      const h = y1 - y0;
      if (h <= 0) return;
      ctx.save();
      ctx.translate(x, 0);
      ctx.fillStyle = poleGrad;
      ctx.strokeStyle = "#48190C";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(0, y0, POLE_W, h, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255,244,220,0.22)";
      ctx.fillRect(11, y0 + 4, 6, Math.max(0, h - 8));

      ctx.lineWidth = 2.5;
      const start = capAtBottom ? y1 - 40 : y0 + 40;
      const dir = capAtBottom ? -1 : 1;
      for (let yy = start; capAtBottom ? yy > y0 + 8 : yy < y1 - 8; yy += 46 * dir) {
        ctx.beginPath();
        ctx.moveTo(4, yy);
        ctx.lineTo(POLE_W - 4, yy);
        ctx.stroke();
      }
      const capY = capAtBottom ? y1 - 18 : y0;
      ctx.fillStyle = "#DD5323";
      ctx.beginPath();
      ctx.roundRect(-7, capY, POLE_W + 14, 18, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,244,220,0.48)";
      ctx.fillRect(-2, capY + 4, POLE_W + 4, 3);
      ctx.restore();
    };

    const drawItems = () => {
      for (const it of s.items) {
        if (it.taken) continue;
        const iy = it.baseY + (reduce ? 0 : Math.sin(s.t * 4.2 + it.seed) * 7);
        const size = ITEM_SIZE[it.kind];
        const im = it.kind === "bowl" ? bowlImgs[it.bowlIdx] : imgs[it.kind];

        ctx.save();
        ctx.translate(it.x, iy);
        const haloR = size * 0.62 + (reduce ? 0 : Math.sin(s.t * 5 + it.seed) * 2.5);
        ctx.drawImage(haloSprites[it.kind], -haloR, -haloR, haloR * 2, haloR * 2);

        if (ready(im)) {
          const r = im.naturalWidth / im.naturalHeight;
          const w = r >= 1 ? size : size * r;
          const h = r >= 1 ? size / r : size;
          ctx.drawImage(im, -w / 2, -h / 2, w, h);
        } else {
          ctx.fillStyle = it.kind === "cup" ? "#7CEEFF" : "#FFC93C";
          ctx.strokeStyle = "#48190C";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    const drawGround = () => {
      const y = H - GROUND;
      ctx.fillStyle = "#7A4A38";
      ctx.fillRect(0, y, W, GROUND);
      ctx.fillStyle = "#48190C";
      ctx.fillRect(0, y, W, 4);
      ctx.fillStyle = "#F8E4C8";
      ctx.fillRect(0, y + 4, W, 3);
      ctx.fillStyle = "#B23A15";
      const stepX = 28;
      let x = s.groundX % stepX;
      if (x > 0) x -= stepX;
      for (; x < W; x += stepX) ctx.fillRect(x, y + 13, 15, 6);
      ctx.fillStyle = "#5B3122";
      ctx.fillRect(0, y + 25, W, GROUND - 25);
    };

    const drawBird = () => {
      if (s.phase === "play" && s.t < s.invulnUntil && Math.floor(s.t * 16) % 2 === 0) {
        ctx.save();
        ctx.globalAlpha = 0.45;
      } else {
        ctx.save();
      }

      const cs = chars[charRef.current];
      const sincePick = (performance.now() - pickAtRef.current) / 1000;
      let im = cs.glide;
      if (s.phase === "over") im = cs.dizzy;
      else if (s.phase === "ready") im = (sincePick < 0.35 || Math.sin(s.t * 6.4) > 0.25) && !reduce ? cs.up : cs.glide;
      else if (s.t - s.flapAt < 0.2) im = cs.up;
      else if (s.vy > 235) im = cs.fall;

      const tilt = s.phase === "play" ? Math.max(-0.28, Math.min(0.42, s.vy / 1050)) : 0;
      ctx.translate(s.x, s.y);

      if (s.shield) {
        const pulse = reduce ? 0 : Math.sin(s.t * 6) * 2;
        const sr = SPRITE * 0.54 + pulse;
        ctx.drawImage(shieldSprite, -sr, -sr, sr * 2, sr * 2);
      }

      ctx.rotate(reduce ? 0 : tilt);
      const sz = s.size;
      if (ready(im)) {
        const r = im.naturalWidth / im.naturalHeight;
        const w = r >= 1 ? sz : sz * r;
        const h = r >= 1 ? sz / r : sz;
        ctx.drawImage(im, -w / 2, -h / 2, w, h);
      } else {
        ctx.fillStyle = "#FFF4DC";
        ctx.strokeStyle = "#48190C";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, HIT_R + 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawEffects = () => {
      for (const pl of s.pulses) {
        const k = pl.age / pl.life;
        const r = (pl.big ? 28 : 24) + k * (pl.big ? 34 : 22);
        ctx.save();
        ctx.globalAlpha = (1 - k) * (pl.big ? 0.85 : 0.6);
        ctx.strokeStyle = pl.big ? "#FFC93C" : "#FFF4DC";
        ctx.lineWidth = (pl.big ? 4 : 2.5) * (1 - k * 0.5);
        ctx.beginPath();
        ctx.arc(W * 0.5, 34, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      for (const sp of s.sparks) {
        const a = Math.max(0, 1 - sp.age / sp.life);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = sp.color;
        ctx.strokeStyle = "#48190C";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      for (const f of s.floats) {
        const a = Math.max(0, 1 - Math.pow(f.age / f.life, 1.6));
        ctx.save();
        ctx.globalAlpha = a;
        ctx.font = "900 16px SVN-Gilroy, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.lineJoin = "round";
        ctx.lineWidth = 4.2;
        ctx.strokeStyle = "#48190C";
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
        ctx.restore();
      }
    };

    const draw = () => {
      drawBg();
      for (const p of s.poles) {
        drawPole(p.x, -10, p.gapY - p.gap / 2, true);
        drawPole(p.x, p.gapY + p.gap / 2, H - GROUND, false);
      }
      drawItems();
      drawGround();
      drawBird();
      drawEffects();
    };

    let raf = 0;
    let last = 0;
    let acc = 0;
    const DT = 1 / 120;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      acc += dt;
      while (acc >= DT) {
        step(DT);
        acc -= DT;
      }
      draw();
    };
    const resize = () => {
      const isTouch = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingQuality = isTouch ? "medium" : "high";
    };
    resize();
    const onVis = () => {
      last = 0;
      if (document.hidden && s.phase === "play") s.vy = Math.min(s.vy, 0);
    };
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // ---- điều khiển: phím, khoá cuộn trang, focus ----
  const close = useCallback(() => onClose(), [onClose]);
  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    lenis?.stop();
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";

      if (e.key === "Escape") {
        e.preventDefault();
        if (showBoardRef.current) {
          setShowBoard(false);
          panel.current?.focus({ preventScroll: true });
        } else {
          close();
        }
      } else if (e.key === "Tab" && panel.current) {
        const trapRoot = showBoardRef.current
          ? panel.current.querySelector<HTMLElement>("[data-leaderboard-modal]") ?? panel.current
          : panel.current;
        const focusables = Array.from(
          trapRoot.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length > 0) {
          const first = focusables[0];
          const lastEl = focusables[focusables.length - 1];
          if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
            e.preventDefault();
            lastEl.focus();
          } else if (!e.shiftKey && document.activeElement === lastEl) {
            e.preventDefault();
            first.focus();
          }
        }
      } else if (isTyping || showBoardRef.current) {
        return;
      } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && phaseRef.current === "ready") {
        e.preventDefault();
        const next: CharId = charRef.current === "che" ? "chut" : "che";
        pickChar(next);
      } else if (e.code === "Space" || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        if (target?.tagName === "BUTTON" && e.code === "Space") return;
        e.preventDefault();
        if (!e.repeat) flapRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      lenis?.start();
      prevFocus?.focus?.();
    };
  }, [close, pickChar]);

  const cleanPlayerName = sanitizePlayerName(playerName);
  const openBoard = () => {
    setShowBoard(true);
    void refreshBoard();
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center overscroll-none bg-brown-deep/88 p-3 md:bg-brown-deep/80 md:backdrop-blur-sm"
      onClick={close}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Mini game Chút Bay"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative aspect-[9/16] h-[min(90svh,calc((100vw-1.5rem)*16/9),740px)] select-none overflow-hidden rounded-card-lg border-[3px] border-brown bg-brown-deep shadow-sticker-lg outline-none [contain:layout_paint]"
      >
        <canvas
          ref={canvas}
          data-sound="off"
          className="block h-full w-full cursor-pointer touch-none select-none"
          onPointerDown={(e) => {
            if (showBoardRef.current) return;
            e.preventDefault();
            if (document.activeElement instanceof HTMLInputElement) {
              document.activeElement.blur();
            }
            flapRef.current();
          }}
          aria-hidden
        />

        {/* điểm thực đang chơi + hiệu ứng cộng điểm + trạng thái Khiên */}
        {phase === "play" && (
          <div className="pointer-events-none absolute inset-x-0 top-3.5 flex flex-col items-center gap-1.5">
            <div className="relative flex items-center justify-center">
              {scoreHit.seq > 0 && (
                <span
                  key={`ring-${scoreHit.seq}`}
                  aria-hidden
                  className={`pointer-events-none absolute inset-0 animate-[score-ring_.46s_ease-out_forwards] rounded-full border-[2.5px] motion-reduce:hidden ${
                    scoreHit.delta >= 2 ? "border-yellow" : "border-cream"
                  }`}
                />
              )}
              <p
                key={scoreHit.seq}
                aria-live="polite"
                className={`tabular relative inline-flex min-w-[68px] items-center justify-center rounded-full border-[2.5px] border-brown px-4 py-1.5 font-display text-[32px] font-black leading-none text-brown shadow-sticker transition-colors ${
                  scoreHit.seq > 0
                    ? `animate-[score-bump_.36s_cubic-bezier(.34,1.56,.64,1)] motion-reduce:animate-none ${
                        scoreHit.delta >= 2 ? "bg-yellow" : "bg-cream"
                      }`
                    : "bg-cream/95"
                }`}
              >
                {score}
              </p>
              {scoreHit.seq > 0 && (
                <span
                  key={`plus-${scoreHit.seq}`}
                  aria-hidden
                  className={`tabular absolute -right-12 top-1/2 -translate-y-1/2 animate-[score-plus_.65s_cubic-bezier(.16,1,.3,1)_forwards] rounded-full border-2 border-brown px-2 py-0.5 font-display text-[15px] font-black leading-none shadow-sticker-sm motion-reduce:animate-none ${
                    scoreHit.delta >= 5
                      ? "bg-red-deep text-yellow"
                      : scoreHit.delta >= 2
                        ? "bg-yellow text-brown"
                        : "bg-cream text-red-deep"
                  }`}
                >
                  +{scoreHit.delta}
                </span>
              )}
            </div>
            {hasShield && (
              <span className="inline-flex items-center gap-1 rounded-full border-2 border-brown bg-ice px-2.5 py-0.5 text-[12px] font-extrabold text-brown shadow-sticker-sm">
                <Image src="/images/game/item-cup.webp?v=2" unoptimized alt="" width={18} height={18} className="size-4 object-contain" />
                Khiên
              </span>
            )}
          </div>
        )}

        {/* màn hình bắt đầu: nút mở BXH góc trái trên (đối xứng nút × góc phải, không đụng tiêu đề ở 360px) */}
        {phase === "ready" && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={openBoard}
            aria-label="Mở bảng xếp hạng"
            className="absolute left-3 top-3 inline-flex h-11 items-center gap-1.5 rounded-full border-2 border-brown bg-yellow px-3 text-[13px] font-extrabold leading-none text-brown shadow-sticker-sm transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream active:translate-y-[1px] active:scale-95"
          >
            <IconTrophy size={16} strokeWidth={2.3} />
            <span>BXH</span>
          </button>
        )}

        {/* màn hình bắt đầu: tiêu đề trên cùng */}
        {phase === "ready" && (
          <div className="pointer-events-none absolute inset-x-0 top-[6%] flex flex-col items-center gap-1.5 px-14 text-center">
            <span className="inline-flex items-center rounded-full border-2 border-brown bg-red-deep px-3 py-0.5 text-[12px] font-extrabold uppercase tracking-[0.08em] text-cream shadow-sticker-sm">
              Bay một Chút!
            </span>
            <h2 className="whitespace-nowrap font-display text-[38px] font-black tracking-[0.02em] leading-none text-brown [text-shadow:0_3px_0_var(--chut-yellow)] sm:text-[42px]">
              CHÚT BAY
            </h2>
          </div>
        )}

        {/* màn hình bắt đầu: nhập tên lưu BXH + chọn nhân vật Bé Chè / Bé Chút + chú thích vật phẩm */}
        {phase === "ready" && (
          <div className="pointer-events-none absolute inset-x-0 bottom-[11.5%] flex flex-col items-center gap-2 px-3.5 text-center">
            {/* ô nhập tên người chơi để tự động lưu điểm kỷ lục vào BXH */}
            <div
              className={`pointer-events-auto flex w-full max-w-[292px] items-center gap-1.5 rounded-full border-[2.5px] bg-cream/95 px-3 py-1 shadow-sticker-sm focus-within:bg-cream focus-within:ring-2 focus-within:ring-yellow ${
                nameNudge > 0 && !cleanPlayerName
                  ? `${nameNudge % 2 ? "animate-[game-shake_.42s_ease-out]" : "animate-[game-shake-b_.42s_ease-out]"} border-red-deep motion-reduce:animate-none`
                  : "border-brown"
              }`}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <label htmlFor="chut-bay-player-name" className="sr-only">
                Tên của bạn trên bảng xếp hạng
              </label>
              <input
                ref={nameInputRef}
                id="chut-bay-player-name"
                type="text"
                value={playerName}
                maxLength={MAX_NAME_LEN}
                autoComplete="nickname"
                required
                aria-invalid={nameNudge > 0 && !cleanPlayerName}
                aria-describedby="chut-bay-start-hint"
                placeholder="Nhập tên của bạn để bắt đầu..."
                onChange={(e) => updatePlayerName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    e.currentTarget.blur();
                    panel.current?.focus({ preventScroll: true });
                  }
                }}
                className="min-w-0 flex-1 bg-transparent py-1 text-[16px] font-bold text-brown placeholder:text-[13.5px] placeholder:font-semibold placeholder:text-brown-soft/75 focus:outline-none"
              />
              {best > 0 && (
                <span
                  title="Điểm kỷ lục của bạn"
                  className="tabular shrink-0 rounded-full border border-brown/30 bg-yellow/80 px-2 py-0.5 text-[12px] font-extrabold leading-none text-brown"
                >
                  Kỷ lục {best}
                </span>
              )}
            </div>

            <div
              role="radiogroup"
              aria-label="Chọn nhân vật"
              className="pointer-events-auto grid w-full max-w-[292px] grid-cols-2 gap-2.5"
              onPointerDown={(e) => e.stopPropagation()}
            >
              {CHAR_IDS.map((id) => {
                const on = id === char;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    data-sound="off"
                    onClick={() => pickChar(id)}
                    className={`relative flex min-h-11 items-center justify-center gap-2 rounded-full border-[2.5px] border-brown px-3 py-1 transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown active:scale-95 ${
                      on
                        ? "-translate-y-0.5 bg-yellow shadow-sticker"
                        : "bg-cream/95 opacity-92 shadow-sticker-sm hover:-translate-y-0.5 hover:opacity-100"
                    }`}
                  >
                    <span className="flex size-9 shrink-0 items-end justify-center overflow-hidden rounded-full border-[1.5px] border-brown/40 bg-paper">
                      <Image src={charSrc(id, "icon")} unoptimized alt="" width={36} height={36} className="size-8 translate-y-0.5 object-contain" />
                    </span>
                    <span className="whitespace-nowrap text-[14.5px] font-extrabold leading-none text-brown">{CHARS[id].name}</span>
                    {on && (
                      <span
                        aria-hidden
                        className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full border-[1.5px] border-brown bg-red-deep text-[12px] font-black leading-none text-cream"
                      >
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* chú thích vật phẩm: luôn giữ gọn trên 1 dòng kể cả ở màn 360px */}
            <div className="inline-flex max-w-full items-center gap-1.5 whitespace-nowrap rounded-2xl border-2 border-brown bg-cream/92 px-2.5 py-1 text-[12px] font-bold text-brown shadow-sticker-sm">
              <span className="inline-flex items-center gap-1">
                <Image src="/images/game/item-bowl.webp?v=2" unoptimized alt="Chén chè" width={18} height={18} className="size-4 shrink-0 object-contain" />
                Chén +2đ
              </span>
              <span className="text-brown/30">|</span>
              <span className="inline-flex items-center gap-1">
                <Image src="/images/game/item-cup.webp?v=2" unoptimized alt="Khiên Ly Chút" width={18} height={18} className="size-4 shrink-0 object-contain" />
                Khiên
              </span>
              <span className="text-brown/30">|</span>
              <span className="inline-flex items-center gap-1">
                <Image src="/images/game/item-met.webp?v=2" unoptimized alt="Mẹt Chút" width={18} height={18} className="size-4 shrink-0 object-contain" />
                Mẹt Chút +5đ
              </span>
            </div>

            <p
              id="chut-bay-start-hint"
              aria-live="polite"
              className={`rounded-full border-2 border-brown px-4 py-1.5 text-[13px] font-extrabold shadow-sticker-sm ${
                cleanPlayerName
                  ? "animate-[game-bob_1.2s_ease-in-out_infinite] bg-yellow text-brown motion-reduce:animate-none"
                  : "bg-cream text-red-deep"
              }`}
            >
              {cleanPlayerName ? "Chạm màn hình hoặc nhấn Space để bay" : "Nhập tên trước rồi mới bay được nhé!"}
            </p>
          </div>
        )}

        {/* màn hình kết thúc */}
        {phase === "over" && (
          <div
            className="absolute inset-0 flex items-center justify-center bg-brown-deep/45 p-4"
            onPointerDown={(e) => {
              e.stopPropagation();
              if (e.target === e.currentTarget && !showBoardRef.current) flapRef.current();
            }}
          >
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="w-full max-w-[296px] animate-[game-pop_.42s_cubic-bezier(.34,1.56,.64,1)] rounded-card-lg border-[3px] border-brown bg-cream p-4 text-center shadow-sticker-lg"
            >
              <div className="mx-auto -mt-11 mb-1 flex size-16 items-center justify-center rounded-full border-[3px] border-brown bg-yellow shadow-sticker-sm">
                <Image
                  src={charSrc(char, "dizzy")}
                  unoptimized
                  alt={`${CHARS[char].name} choáng váng`}
                  width={56}
                  height={56}
                  className="size-14 object-contain"
                />
              </div>
              <p className="font-display text-[23px] font-black leading-tight text-red-deep">Ối, {CHARS[char].name} té rồi!</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <div className="rounded-[14px] border border-brown/15 bg-paper py-2">
                  <p className="text-[12.5px] font-semibold text-brown-soft">Điểm</p>
                  <p className="tabular font-display text-[34px] font-black leading-none text-brown">{score}</p>
                </div>
                <div className="rounded-[14px] border border-brown/15 bg-paper py-2">
                  <p className="text-[12.5px] font-semibold text-brown-soft">Kỷ lục của bạn</p>
                  <p className="tabular font-display text-[34px] font-black leading-none text-brown">{best}</p>
                </div>
              </div>
              {tastedIds.length > 0 && (
                <div className="mt-2 flex flex-col items-center gap-1 rounded-xl border border-brown/12 bg-paper/70 px-2.5 py-1.5">
                  <div className="flex items-center justify-center gap-1">
                    {tastedIds.slice(0, 6).map((idx) => (
                      <Image
                        key={BOWLS[idx].slug}
                        src={`/images/game/bowls/${BOWLS[idx].slug}.webp`}
                        unoptimized
                        alt={BOWLS[idx].label}
                        title={BOWLS[idx].label}
                        width={22}
                        height={22}
                        className="size-5 object-contain"
                      />
                    ))}
                    {tastedIds.length > 6 && (
                      <span className="tabular rounded-full bg-brown/10 px-1.5 text-[12px] font-extrabold text-brown">
                        +{tastedIds.length - 6}
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] font-bold text-brown-soft">
                    Đã nếm <span className="tabular text-red-deep">{tastedIds.length}/20</span> vị chè Huế
                  </p>
                </div>
              )}

              {/* trạng thái lưu kỷ lục BXH hoặc nhập tên lưu ngay nếu chưa nhập trước khi chơi */}
              {score > 0 && saveState !== "idle" && cleanPlayerName && (
                <div className="mt-2 rounded-xl border border-brown/15 bg-yellow/45 px-3 py-1.5 text-[12.5px] font-bold text-brown">
                  {isNewBest ? (
                    <p>
                      Kỷ lục mới của <span className="font-extrabold text-red-deep">{cleanPlayerName}</span>!
                    </p>
                  ) : (
                    <p>
                      Kỷ lục của <span className="font-extrabold">{cleanPlayerName}</span>: <span className="tabular font-extrabold text-red-deep">{best}</span>
                    </p>
                  )}
                  <p className="mt-0.5 text-[12px] font-extrabold text-brown-soft">
                    {saveState === "saving"
                      ? "Đang đồng bộ lên BXH..."
                      : myRank
                        ? `Đang xếp Hạng #${myRank} trên BXH`
                        : "Đã ghi nhận vào BXH"}
                  </p>
                </div>
              )}

              {score > 0 && saveState === "idle" && (
                <form
                  className="mt-2 flex items-center gap-1.5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!cleanPlayerName) return;
                    void submitScore(cleanPlayerName, score, char, tastedIds.length);
                  }}
                >
                  <label htmlFor="chut-bay-save-name" className="sr-only">
                    Nhập tên để lưu kỷ lục vào BXH
                  </label>
                  <input
                    id="chut-bay-save-name"
                    type="text"
                    value={playerName}
                    maxLength={MAX_NAME_LEN}
                    placeholder="Nhập tên lưu BXH..."
                    onChange={(e) => updatePlayerName(e.target.value)}
                    className="min-w-0 flex-1 rounded-full border-2 border-brown bg-paper px-3 py-1.5 text-[16px] font-bold text-brown placeholder:text-[13px] placeholder:font-semibold placeholder:text-brown-soft/75 focus:outline-none focus:ring-2 focus:ring-yellow"
                  />
                  <button
                    type="submit"
                    disabled={!cleanPlayerName}
                    className="shrink-0 rounded-full border-2 border-brown bg-yellow px-3.5 py-1.5 text-[13px] font-extrabold text-brown shadow-sticker-sm transition-transform hover:-translate-y-0.5 active:translate-y-[1px] disabled:opacity-45"
                  >
                    Lưu
                  </button>
                </form>
              )}

              <div className="mt-3 flex flex-col gap-2">
                <button
                  type="button"
                  data-sound="off"
                  autoFocus={!!cleanPlayerName || score === 0}
                  onClick={() => restartRef.current()}
                  className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-red-deep px-5 text-[16px] font-bold text-cream shadow-sticker transition-[transform,filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown active:translate-y-[2px] active:scale-[0.98]"
                >
                  Chơi lại
                </button>
                <button
                  type="button"
                  onClick={openBoard}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border-2 border-brown bg-yellow px-4 text-[14px] font-extrabold text-brown shadow-sticker-sm transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown active:scale-[0.98]"
                >
                  <IconTrophy size={16} strokeWidth={2.3} />
                  <span>Xem BXH</span>
                </button>
              </div>
              <p className="mt-1.5 text-[12px] font-medium text-brown-soft">Nhấn Space hoặc chạm nền tối để đổi nhân vật</p>
            </div>
          </div>
        )}

        {showBoard && (
          <LeaderboardModal
            entries={board}
            loading={boardLoading}
            currentPlayerName={playerName}
            onClose={() => {
              setShowBoard(false);
              panel.current?.focus({ preventScroll: true });
            }}
          />
        )}

        <button
          type="button"
          onClick={close}
          aria-label="Đóng game"
          className="absolute right-3 top-3 inline-flex size-11 items-center justify-center rounded-full border-2 border-cream/30 bg-brown-deep/85 text-cream transition-transform hover:bg-brown-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow active:scale-95"
        >
          <IconClose size={20} />
        </button>
      </div>
    </div>
  );
}
