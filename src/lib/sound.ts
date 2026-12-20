"use client";
// Hiệu ứng âm thanh khi tương tác — tổng hợp trực tiếp bằng Web Audio (không cần file âm thanh, rất nhẹ).
// Trình duyệt chỉ cho phát âm thanh sau lần chạm/bấm đầu tiên của khách, nên AudioContext được mở ở lần tương tác đầu.
// Khách bật/tắt bằng nút loa trên header; lựa chọn được nhớ trong localStorage.

export type SoundName =
  | "tick"
  | "pop"
  | "whoosh"
  | "bubble"
  | "success"
  | "drag"
  | "flap"
  | "score"
  | "bonk"
  | "pickup"
  | "shield"
  | "shieldBreak"
  | "jackpot"
  | "flapChut"
  | "flapChe"
  | "hitChut"
  | "hitChe"
  | "fallChut"
  | "fallChe"
  | "thud";

const KEY = "chechut-sound";
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;
let suppressUntil = 0;
let unlocked = false; // chỉ tạo AudioContext sau lần chạm đầu → không bị trình duyệt cảnh báo
const listeners = new Set<(on: boolean) => void>();

function readPref() {
  try {
    const v = localStorage.getItem(KEY);
    if (v !== null) enabled = v === "on";
  } catch {
    /* chế độ riêng tư */
  }
}
if (typeof window !== "undefined") readPref();

function audio(): AudioContext | null {
  if (typeof window === "undefined" || !unlocked) return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freqFrom: number, freqTo: number, dur: number, type: OscillatorType, gain: number, delay = 0) {
  const a = audio();
  if (!a || !master) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freqFrom, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur: number, fromHz: number, toHz: number, gain: number) {
  const a = audio();
  if (!a || !master) return;
  const t = a.currentTime;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = 0.9;
  f.frequency.setValueAtTime(fromHz, t);
  f.frequency.exponentialRampToValueAtTime(toHz, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

const RECIPES: Record<SoundName, () => void> = {
  // bấm nút / chọn chip: tiếng "tách" gỗ nhỏ
  tick: () => tone(1500, 900, 0.05, "triangle", 0.12),
  // thêm vào giỏ: "bóc" tròn vui tai, nảy lên
  pop: () => {
    tone(420, 980, 0.12, "sine", 0.32);
    tone(1300, 1700, 0.08, "sine", 0.1, 0.07);
  },
  // vòng tròn mở màn hình chờ / mở giỏ: gió lướt
  whoosh: () => noise(0.55, 300, 2400, 0.22),
  // Bé Chút phản ứng / bong bóng: hai nốt "pip-pip"
  bubble: () => {
    tone(880, 1040, 0.07, "sine", 0.14);
    tone(1170, 1390, 0.08, "sine", 0.12, 0.08);
  },
  // đặt đơn xong: hợp âm Đô–Mi–Sol đi lên
  success: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.32, "sine", 0.16, i * 0.09));
  },
  // kéo vòng chén qua từng chén: tiếng "tích" rất khẽ
  drag: () => tone(2200, 1800, 0.025, "square", 0.025),
  // mini game Chút Bay: vỗ cánh nhẹ, qua cột tre, va chạm
  flap: () => tone(310, 530, 0.075, "sine", 0.14),
  score: () => {
    tone(784, 784, 0.07, "sine", 0.16);
    tone(1047, 1047, 0.14, "sine", 0.16, 0.065);
  },
  bonk: () => tone(300, 105, 0.19, "triangle", 0.22),
  // ăn Chén chè (+2đ): tiếng "bóc" ngọt nảy đôi
  pickup: () => {
    tone(587, 880, 0.09, "sine", 0.2);
    tone(1175, 1397, 0.11, "sine", 0.17, 0.06);
  },
  // ăn Ly Chút Mát (bật khiên băng): tiếng chuông mát lấp lánh
  shield: () => {
    [659, 880, 1175, 1568].forEach((f, i) => tone(f, f * 1.03, 0.16, "sine", 0.14, i * 0.05));
  },
  // vỡ khiên đỡ đòn: tiếng băng vỡ + nảy thoát hiểm
  shieldBreak: () => {
    noise(0.16, 1800, 600, 0.18);
    tone(520, 760, 0.13, "triangle", 0.18, 0.04);
  },
  // ăn Mẹt Chút Vàng (+5đ): hợp âm vàng rộn ràng
  jackpot: () => {
    [587, 740, 880, 1175, 1480].forEach((f, i) => tone(f, f, 0.24, "sine", 0.17, i * 0.055));
  },
  // ---- tiếng riêng từng nhân vật trong Chút Bay ----
  // Bé Chút vỗ cánh: tiếng "phạch" trầm, khoẻ + gió vạt áo
  flapChut: () => {
    tone(210, 430, 0.085, "triangle", 0.17);
    noise(0.09, 700, 1600, 0.07);
  },
  // Bé Chè vỗ cánh: tiếng "píu" cao, trong trẻo + lấp lánh nhẹ
  flapChe: () => {
    tone(560, 940, 0.07, "sine", 0.14);
    tone(1250, 1580, 0.05, "sine", 0.06, 0.035);
  },
  // Bé Chút va chạm: "bốp" + tiếng "oái" trầm trượt xuống
  hitChut: () => {
    noise(0.12, 900, 220, 0.26);
    tone(430, 150, 0.3, "triangle", 0.2, 0.03);
  },
  // Bé Chè va chạm: "bộp" nhẹ hơn + tiếng "ối" cao trượt xuống
  hitChe: () => {
    noise(0.1, 1300, 380, 0.2);
    tone(920, 330, 0.3, "triangle", 0.18, 0.03);
    tone(1240, 560, 0.18, "sine", 0.07, 0.06);
  },
  // rơi từ trên xuống sau khi đâm cột: tiếng còi trượt kiểu hoạt hình
  fallChut: () => tone(720, 170, 0.6, "sine", 0.11, 0.08),
  fallChe: () => tone(1150, 280, 0.6, "sine", 0.1, 0.08),
  // chạm đất: "bịch" trầm
  thud: () => {
    tone(150, 52, 0.2, "sine", 0.34);
    noise(0.11, 420, 120, 0.2);
  },
};

let lastPlay = 0;
export const sound = {
  play(name: SoundName) {
    if (!enabled || typeof window === "undefined") return;
    const now = performance.now();
    if (name === "drag" && now - lastPlay < 55) return; // tránh dồn tiếng khi kéo nhanh
    lastPlay = now;
    try {
      RECIPES[name]();
    } catch {
      /* trình duyệt chặn âm thanh: bỏ qua */
    }
  },
  /** Chặn tiếng "tick" chung trong ít mili giây (khi nút đã có âm riêng, vd. thêm vào giỏ) */
  suppressTick(ms = 120) {
    suppressUntil = performance.now() + ms;
  },
  tickSuppressed: () => performance.now() < suppressUntil,
  isOn: () => enabled,
  set(on: boolean) {
    enabled = on;
    try {
      localStorage.setItem(KEY, on ? "on" : "off");
    } catch {
      /* bỏ qua */
    }
    listeners.forEach((l) => l(on));
    if (on) this.play("bubble");
  },
  subscribe(l: (on: boolean) => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  /** mở khoá AudioContext ở lần chạm đầu tiên */
  unlock: () => {
    unlocked = true;
    if (enabled) audio();
  },
};

// Video nhúng (AutoVideo) báo đang phát có tiếng hay không → nhạc nền (BgMusic) nhường chỗ
export const VIDEO_SOUND_EVENT = "chut:video-sound";
// BgMusic báo trạng thái đang chờ tương tác đầu tiên (trình duyệt mobile chặn tự phát) → SoundToggle hỗ trợ bật ngay trong 1 chạm
export const BGM_BLOCKED_EVENT = "chut:bgm-blocked";
export const BGM_START_EVENT = "chut:bgm-start";
