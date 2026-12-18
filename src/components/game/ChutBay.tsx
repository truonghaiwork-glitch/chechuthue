"use client";
// Mini game "Chút Bay": người chơi chọn nhân vật Bé Chè hoặc Bé Chút trước khi bay qua các cặp cột tre,
// thu thập Chén chè (+2đ), Ly Chút Mát (khiên đỡ 1 va chạm) và Mẹt Chút Vàng (+5đ).
// Chạm màn hình / chuột / Space / ↑ để vỗ cánh; ← / → ở màn chờ để đổi nhanh nhân vật.
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { IconClose } from "@/components/ui/Icons";
import { sound } from "@/lib/sound";
import { CHAR_EVENT, CHAR_IDS, CHAR_KEY, CHARS, type CharId } from "./chars";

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
const SPRITE = 76; // cỡ vẽ nhân vật
const DAY_NIGHT_SPAN = 10; // mỗi 10 điểm chuyển cảnh Hoàng hôn ↔ Đêm trăng Huế
const BEST_KEY = "chechut-chut-bay-best";

type Phase = "ready" | "play" | "over";
type ItemKind = "bowl" | "cup" | "met";
type Pole = { x: number; gapY: number; gap: number; passed: boolean };
type Collectible = { x: number; baseY: number; kind: ItemKind; seed: number; taken: boolean };
type FloatText = { x: number; y: number; text: string; color: string; age: number; life: number };
type Spark = { x: number; y: number; vx: number; vy: number; r: number; color: string; age: number; life: number };

type Pose = "up" | "glide" | "fall" | "dizzy";
const POSES: Pose[] = ["up", "glide", "fall", "dizzy"];
const charSrc = (id: CharId, p: Pose | "icon") => `/images/game/${CHARS[id].prefix}-${p}.webp`;

const IMG = {
  bowl: "/images/game/item-bowl.webp",
  cup: "/images/game/item-cup.webp",
  met: "/images/game/item-met.webp",
  bg: "/images/game/bg.webp",
  bgNight: "/images/game/bg-night.webp",
} as const;

const ITEM_SIZE: Record<ItemKind, number> = {
  bowl: 44,
  cup: 46,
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

const ready = (im?: HTMLImageElement) => !!im && im.complete && im.naturalWidth > 0;

export default function ChutBay({ onClose }: { onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [hasShield, setHasShield] = useState(false);
  const [itemsCount, setItemsCount] = useState(0);
  const [char, setChar] = useState<CharId>("chut");
  const charRef = useRef<CharId>("chut");
  const pickAtRef = useRef<number>(-10);
  const phaseRef = useRef<Phase>("ready");
  const flapRef = useRef<() => void>(() => {});
  const restartRef = useRef<() => void>(() => {});
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      setBest(Number(localStorage.getItem(BEST_KEY) || 0));
      const saved = localStorage.getItem(CHAR_KEY) as CharId | null;
      if (saved && saved in CHARS) {
        setChar(saved);
        charRef.current = saved;
      }
    } catch {
      /* chế độ riêng tư */
    }
  }, []);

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
    // Trả focus về khung game để nhấn Space sau khi chọn nhân vật là bay ngay
    panel.current?.focus({ preventScroll: true });
  }, []);

  // ---- vòng lặp game ----
  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const imgs = loadImages();
    const chars = loadChars();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const s = {
      phase: "ready" as Phase,
      x: W * 0.5,
      y: H * 0.32,
      vy: 0,
      t: 0,
      bgX: 0,
      groundX: 0,
      nightMix: 0, // 0 = hoàng hôn, 1 = đêm trăng Huế
      poles: [] as Pole[],
      polesSpawned: 0,
      items: [] as Collectible[],
      floats: [] as FloatText[],
      sparks: [] as Spark[],
      shield: false,
      invulnUntil: -1,
      itemsPicked: 0,
      score: 0,
      speed: SPEED_START,
      overAt: 0,
      flapAt: -1,
    };

    const addFloat = (x: number, y: number, text: string, color: string) => {
      s.floats.push({ x, y, text, color, age: 0, life: 0.9 });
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

    const gapFor = (n: number) => Math.max(GAP_MIN, GAP_START - n * 1.6);
    const newPole = (x: number): Pole => {
      const gap = gapFor(s.polesSpawned);
      const top = 74;
      const bottom = H - GROUND - 74;
      return { x, gap, gapY: top + gap / 2 + Math.random() * (bottom - top - gap), passed: false };
    };

    // Sinh vật phẩm ở hành lang trống giữa 2 cặp cột tre
    const maybeSpawnItem = (prevPole: Pole, nextPole: Pole) => {
      const idx = s.polesSpawned;
      if (idx > 2 && Math.random() > 0.65) return;
      const midX = (prevPole.x + POLE_W + nextPole.x) / 2;
      const midY = (prevPole.gapY + nextPole.gapY) / 2 + (Math.random() - 0.5) * 68;
      const safeY = Math.max(96, Math.min(H - GROUND - 96, midY));

      let kind: ItemKind = "bowl";
      const r = Math.random();
      if (idx === 2) {
        kind = r < 0.6 ? "bowl" : "cup";
      } else if (idx >= 4 && r > 0.82) {
        kind = "met";
      } else if (!s.shield && r > 0.56) {
        kind = "cup";
      } else if (s.shield && r > 0.74) {
        kind = "cup";
      }

      s.items.push({ x: midX, baseY: safeY, kind, seed: Math.random() * Math.PI * 2, taken: false });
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
      s.y = H * 0.32;
      s.vy = 0;
      s.poles = [];
      s.polesSpawned = 0;
      s.items = [];
      s.floats = [];
      s.sparks = [];
      s.shield = false;
      s.invulnUntil = -1;
      s.itemsPicked = 0;
      s.score = 0;
      s.speed = SPEED_START;
      s.nightMix = 0;
      setScore(0);
      setHasShield(false);
      setItemsCount(0);
      setIsNewBest(false);
      setPhase("ready");
    };

    const breakShield = (bounceVy: number) => {
      s.shield = false;
      s.invulnUntil = s.t + 1.15;
      s.vy = bounceVy;
      setHasShield(false);
      navigator.vibrate?.(35);
      sound.play("shieldBreak");
      addFloat(s.x, s.y - 28, "ĐỠ ĐƯỢC!", "#7CEEFF");
      addBurst(s.x, s.y, ["#7CEEFF", "#FFFFFF", "#FFC93C"], 14);
    };

    const die = () => {
      if (s.phase !== "play") return;
      s.phase = "over";
      phaseRef.current = "over";
      s.overAt = s.t;
      s.shield = false;
      setHasShield(false);
      setItemsCount(s.itemsPicked);
      navigator.vibrate?.(60);
      let beatRecord = false;
      try {
        const prev = Number(localStorage.getItem(BEST_KEY) || 0);
        if (s.score > prev) {
          localStorage.setItem(BEST_KEY, String(s.score));
          setBest(s.score);
          setIsNewBest(true);
          beatRecord = true;
        }
      } catch {
        /* bỏ qua */
      }
      sound.play(beatRecord && s.score > 0 ? "success" : "bonk");
      setPhase("over");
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
      sound.play("flap");
    };

    const collectItem = (it: Collectible, iy: number) => {
      it.taken = true;
      s.itemsPicked += 1;
      if (it.kind === "bowl") {
        s.score += 2;
        setScore(s.score);
        sound.play("pickup");
        addFloat(it.x, iy - 12, "+2 Chè Sen!", "#FFC93C");
        addBurst(it.x, iy, ["#FFC93C", "#FFF4DC", "#DD5323"], 10);
      } else if (it.kind === "met") {
        s.score += 5;
        setScore(s.score);
        sound.play("jackpot");
        addFloat(it.x, iy - 14, "Mẹt Chút +5!", "#FFC93C");
        addBurst(it.x, iy, ["#FFC93C", "#C8102E", "#A874D8", "#54A463"], 16);
      } else {
        if (!s.shield) {
          s.shield = true;
          setHasShield(true);
          sound.play("shield");
          addFloat(it.x, iy - 12, "Khiên Mát!", "#8CF4FF");
        } else {
          s.score += 3;
          setScore(s.score);
          sound.play("pickup");
          addFloat(it.x, iy - 12, "Mát x2 +3!", "#8CF4FF");
        }
        addBurst(it.x, iy, ["#7CEEFF", "#FFF4DC", "#40C9E0"], 12);
      }
    };

    const step = (dt: number) => {
      s.t += dt;
      // Chuyển cảnh mượt Hoàng hôn ↔ Đêm trăng Huế
      const targetNight = Math.floor(s.score / DAY_NIGHT_SPAN) % 2 === 1 ? 1 : 0;
      if (reduce) {
        s.nightMix = targetNight;
      } else if (s.nightMix !== targetNight) {
        const delta = dt * 0.65;
        s.nightMix = targetNight > s.nightMix ? Math.min(1, s.nightMix + delta) : Math.max(0, s.nightMix - delta);
      }

      for (const f of s.floats) {
        f.age += dt;
        f.y -= 42 * dt;
      }
      if (s.floats.length) s.floats = s.floats.filter((f) => f.age < f.life);

      for (const sp of s.sparks) {
        sp.age += dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 180 * dt;
      }
      if (s.sparks.length) s.sparks = s.sparks.filter((sp) => sp.age < sp.life);

      if (s.phase === "ready") {
        s.x = W * 0.5;
        const sincePick = (performance.now() - pickAtRef.current) / 1000;
        const hop = !reduce && sincePick >= 0 && sincePick < 0.32 ? -Math.sin((sincePick / 0.32) * Math.PI) * 14 : 0;
        s.y = H * 0.32 + (reduce ? 0 : Math.sin(s.t * 3.2) * 7) + hop;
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
        }
        return;
      }

      // Lướt mượt từ giữa màn chờ về vị trí bay chuẩn BIRD_X ngay khi bắt đầu
      if (Math.abs(s.x - BIRD_X) > 0.4) {
        s.x += (BIRD_X - s.x) * Math.min(1, dt * 6.5);
      } else {
        s.x = BIRD_X;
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
          s.score += 1;
          setScore(s.score);
          sound.play("score");
        }
      }
      if (s.poles.length && s.poles[0].x < -POLE_W - 14) s.poles.shift();
      const last = s.poles[s.poles.length - 1];
      if (last && last.x < W + 64 - SPACING) spawnNextPole(last.x + SPACING);

      // Cập nhật & kiểm tra ăn vật phẩm
      for (const it of s.items) {
        it.x -= s.speed * dt;
        if (it.taken) continue;
        const iy = it.baseY + (reduce ? 0 : Math.sin(s.t * 4.2 + it.seed) * 7);
        const r = PICKUP_R + (it.kind === "met" ? 4 : 0);
        if ((s.x - it.x) ** 2 + (s.y - iy) ** 2 <= r * r) {
          collectItem(it, iy);
        }
      }
      if (s.items.length) s.items = s.items.filter((it) => !it.taken && it.x > -70);

      // Va chạm trần, đất, cột tre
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
        if (s.nightMix < 0.995 || !ready(imgs.bgNight)) drawTiledBg(imgs.bg, 1);
        if (ready(imgs.bgNight) && s.nightMix > 0.005) drawTiledBg(imgs.bgNight, s.nightMix);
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
      const g = ctx.createLinearGradient(x, 0, x + POLE_W, 0);
      g.addColorStop(0, "#245A33");
      g.addColorStop(0.35, "#54A463");
      g.addColorStop(0.62, "#3B8049");
      g.addColorStop(1, "#1D4628");
      ctx.fillStyle = g;
      ctx.strokeStyle = "#48190C";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x, y0, POLE_W, h, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(255,244,220,0.22)";
      ctx.fillRect(x + 11, y0 + 4, 6, Math.max(0, h - 8));

      ctx.lineWidth = 2.5;
      const start = capAtBottom ? y1 - 40 : y0 + 40;
      const dir = capAtBottom ? -1 : 1;
      for (let yy = start; capAtBottom ? yy > y0 + 8 : yy < y1 - 8; yy += 46 * dir) {
        ctx.beginPath();
        ctx.moveTo(x + 4, yy);
        ctx.lineTo(x + POLE_W - 4, yy);
        ctx.stroke();
      }
      const capY = capAtBottom ? y1 - 18 : y0;
      ctx.fillStyle = "#DD5323";
      ctx.beginPath();
      ctx.roundRect(x - 7, capY, POLE_W + 14, 18, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(255,244,220,0.48)";
      ctx.fillRect(x - 2, capY + 4, POLE_W + 4, 3);
    };

    const drawItems = () => {
      for (const it of s.items) {
        if (it.taken) continue;
        const iy = it.baseY + (reduce ? 0 : Math.sin(s.t * 4.2 + it.seed) * 7);
        const size = ITEM_SIZE[it.kind];
        const im = imgs[it.kind];

        ctx.save();
        ctx.translate(it.x, iy);
        const haloR = size * 0.62 + (reduce ? 0 : Math.sin(s.t * 5 + it.seed) * 2.5);
        const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, haloR);
        if (it.kind === "cup") {
          grad.addColorStop(0, "rgba(140, 244, 255, 0.65)");
          grad.addColorStop(1, "rgba(140, 244, 255, 0)");
        } else if (it.kind === "met") {
          grad.addColorStop(0, "rgba(255, 201, 60, 0.75)");
          grad.addColorStop(1, "rgba(255, 201, 60, 0)");
        } else {
          grad.addColorStop(0, "rgba(255, 244, 220, 0.7)");
          grad.addColorStop(1, "rgba(255, 201, 60, 0)");
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, haloR, 0, Math.PI * 2);
        ctx.fill();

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
        const sg = ctx.createRadialGradient(0, 0, sr * 0.35, 0, 0, sr);
        sg.addColorStop(0, "rgba(140, 244, 255, 0.06)");
        sg.addColorStop(0.75, "rgba(110, 232, 248, 0.26)");
        sg.addColorStop(1, "rgba(180, 250, 255, 0.55)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(0, 0, sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = "rgba(220, 252, 255, 0.92)";
        ctx.stroke();
      }

      ctx.rotate(reduce ? 0 : tilt);
      const sz = s.phase === "ready" ? SPRITE + 8 : SPRITE;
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
        ctx.font = "900 18px SVN-Gilroy, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.lineJoin = "round";
        ctx.lineWidth = 4.5;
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
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      acc += dt;
      while (acc >= DT) {
        step(DT);
        acc -= DT;
      }
      draw();
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingQuality = "high";
    };
    resize();
    const onVis = () => {
      last = 0;
      if (document.hidden && s.phase === "play") s.vy = Math.min(s.vy, 0);
    };
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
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
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && phaseRef.current === "ready") {
        e.preventDefault();
        const next: CharId = charRef.current === "che" ? "chut" : "che";
        pickChar(next);
      } else if (e.code === "Space" || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        if ((e.target as HTMLElement)?.tagName === "BUTTON" && e.code === "Space") return;
        e.preventDefault();
        if (!e.repeat) flapRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prevOverflow;
      lenis?.start();
      prevFocus?.focus?.();
    };
  }, [close, pickChar]);

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-brown-deep/80 p-3 backdrop-blur-sm"
      onClick={close}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Mini game Chút Bay"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative aspect-[9/16] h-[min(90svh,calc((100vw-1.5rem)*16/9),740px)] overflow-hidden rounded-[24px] border-[3px] border-brown bg-brown-deep shadow-[8px_8px_0_#48190C] outline-none"
      >
        <canvas
          ref={canvas}
          data-sound="off"
          className="block h-full w-full cursor-pointer touch-none select-none"
          onPointerDown={(e) => {
            e.preventDefault();
            flapRef.current();
          }}
          aria-hidden
        />

        {/* điểm đang chơi + trạng thái khiên */}
        {phase === "play" && (
          <div className="pointer-events-none absolute inset-x-0 top-3.5 flex flex-col items-center gap-1.5">
            <p
              aria-live="polite"
              className="tabular inline-flex min-w-[64px] items-center justify-center rounded-full border-[2.5px] border-brown bg-cream/95 px-4 py-1.5 font-display text-[32px] font-black leading-none text-brown shadow-[0_4px_0_#48190C]"
            >
              {score}
            </p>
            {hasShield && (
              <span className="inline-flex items-center gap-1 rounded-full border-2 border-brown bg-[#DDF9FF] px-2.5 py-0.5 text-[12px] font-extrabold text-brown shadow-[0_2px_0_#48190C]">
                <Image src="/images/game/item-cup.webp" alt="" width={18} height={18} className="size-4 object-contain" />
                Khiên Mát
              </span>
            )}
          </div>
        )}

        {/* màn hình bắt đầu: tiêu đề trên cùng */}
        {phase === "ready" && (
          <div className="pointer-events-none absolute inset-x-0 top-[5.5%] flex flex-col items-center gap-2 px-6 text-center">
            <span className="inline-flex items-center rounded-full border-2 border-brown bg-red-deep px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-[0.08em] text-cream shadow-[0_2px_0_#48190C]">
              Bay một Chút!
            </span>
            <h2 className="font-display text-[42px] font-black tracking-[0.02em] leading-none text-brown [text-shadow:0_3px_0_#FFC93C]">
              CHÚT BAY
            </h2>
          </div>
        )}

        {/* màn hình bắt đầu: chọn nhân vật Bé Chè / Bé Chút + chú thích vật phẩm */}
        {phase === "ready" && (
          <div className="pointer-events-none absolute inset-x-0 bottom-[10.5%] flex flex-col items-center gap-2 px-3.5 text-center">
            <p className="rounded-full bg-cream/85 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-brown">
              Chọn nhân vật bay cùng bạn
            </p>

            <div
              role="radiogroup"
              aria-label="Chọn nhân vật"
              className="pointer-events-auto grid w-full max-w-[272px] grid-cols-2 gap-2.5"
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
                    className={`relative flex items-center justify-center gap-2 rounded-full border-[2.5px] border-brown px-3 py-1.5 transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown active:scale-95 ${
                      on
                        ? "-translate-y-0.5 bg-yellow shadow-[0_4px_0_#48190C]"
                        : "bg-cream/95 opacity-92 shadow-[0_2px_0_#48190C] hover:-translate-y-0.5 hover:opacity-100"
                    }`}
                  >
                    <span className="flex size-10 shrink-0 items-end justify-center overflow-hidden rounded-full border-[1.5px] border-brown/40 bg-paper">
                      <Image src={charSrc(id, "icon")} alt="" width={40} height={40} className="size-9 translate-y-0.5 object-contain" />
                    </span>
                    <span className="text-[15px] font-extrabold leading-none text-brown">{CHARS[id].name}</span>
                    {on && (
                      <span
                        aria-hidden
                        className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full border-[1.5px] border-brown bg-red-deep text-[11px] font-black leading-none text-cream"
                      >
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* chú thích 3 vật phẩm Chè Chút */}
            <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-brown bg-cream/92 px-3 py-1 text-[11.5px] font-bold text-brown shadow-[0_2px_0_#48190C]">
              <span className="inline-flex items-center gap-1">
                <Image src="/images/game/item-bowl.webp" alt="Chén chè" width={20} height={20} className="size-4 object-contain" />
                +2đ
              </span>
              <span className="text-brown/30">|</span>
              <span className="inline-flex items-center gap-1">
                <Image src="/images/game/item-cup.webp" alt="Ly Chút Mát" width={20} height={20} className="size-4 object-contain" />
                Khiên
              </span>
              <span className="text-brown/30">|</span>
              <span className="inline-flex items-center gap-1">
                <Image src="/images/game/item-met.webp" alt="Mẹt Chút" width={20} height={20} className="size-4 object-contain" />
                +5đ
              </span>
            </div>

            <p className="animate-[game-bob_1.2s_ease-in-out_infinite] rounded-full border-2 border-brown bg-yellow px-4 py-1.5 text-[13.5px] font-extrabold text-brown shadow-[0_3px_0_#48190C] motion-reduce:animate-none">
              Chạm màn hình hoặc nhấn Space để bay
            </p>
            {best > 0 && (
              <p className="rounded-full bg-brown-deep/80 px-3 py-0.5 text-[12.5px] font-semibold text-cream">
                Kỷ lục của bạn: <span className="tabular font-bold text-yellow">{best}</span>
              </p>
            )}
          </div>
        )}

        {/* màn hình kết thúc */}
        {phase === "over" && (
          <div
            className="absolute inset-0 flex items-center justify-center bg-brown-deep/45 p-5"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div className="w-full max-w-[288px] animate-[game-pop_.42s_cubic-bezier(.34,1.56,.64,1)] rounded-[22px] border-[3px] border-brown bg-cream p-5 text-center shadow-[6px_6px_0_#48190C]">
              <div className="mx-auto -mt-12 mb-1 flex size-20 items-center justify-center rounded-full border-[3px] border-brown bg-yellow shadow-[0_3px_0_#48190C]">
                <Image
                  src={charSrc(char, "dizzy")}
                  alt={`${CHARS[char].name} choáng váng`}
                  width={64}
                  height={64}
                  className="size-16 object-contain"
                />
              </div>
              <p className="font-display text-[25px] font-black leading-tight text-red-deep">Ối, {CHARS[char].name} té rồi!</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-[14px] border border-brown/15 bg-paper py-2.5">
                  <p className="text-[13px] font-semibold text-brown-soft">Điểm</p>
                  <p className="tabular font-display text-[38px] font-black leading-none text-brown">{score}</p>
                </div>
                <div className="rounded-[14px] border border-brown/15 bg-paper py-2.5">
                  <p className="text-[13px] font-semibold text-brown-soft">Kỷ lục</p>
                  <p className="tabular font-display text-[38px] font-black leading-none text-brown">{best}</p>
                </div>
              </div>
              {itemsCount > 0 && (
                <p className="mt-2.5 text-[13px] font-bold text-brown-soft">
                  Đã thưởng thức <span className="tabular text-red-deep">{itemsCount}</span> món Chè Chút
                </p>
              )}
              {isNewBest && score > 0 && (
                <p className="mt-2.5 rounded-xl bg-yellow/45 px-3 py-1.5 text-[14px] font-bold text-brown">
                  Kỷ lục mới! Thưởng mình một Chút chè nha!
                </p>
              )}
              <button
                type="button"
                data-sound="off"
                autoFocus
                onClick={() => restartRef.current()}
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-red-deep px-5 text-[17px] font-bold text-cream shadow-[0_4px_0_#48190C] transition-transform hover:bg-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown active:translate-y-[2px] active:scale-[0.98]"
              >
                Chơi lại / Đổi nhân vật
              </button>
              <p className="mt-2 text-[12px] font-medium text-brown-soft">Nhấn Space hoặc chạm để về màn chọn</p>
            </div>
          </div>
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
