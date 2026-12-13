// Ảnh chia sẻ link (Open Graph) 1200×630 dựng từ các lớp banner khai trương:
// bỏ bảng tên món, đưa cụm tiêu đề xuống giữa và phóng to. Chạy: node scripts/make-og.mjs [preview.jpg]
import sharp from "sharp";
const W = 1920, H = 1080, K = W / 12598;
const DIR = "public/images/banner/kt/";
const S = Number(process.env.OG_S ?? 1.28);          // hệ số phóng cụm tiêu đề
const CX = Number(process.env.OG_CX ?? 3560);        // tâm ngang cụm (đơn vị khung 12598)
const CY = 7087 / 2;                                 // tâm dọc: giữa khung
const INFO = [
  ["@logo", [3568, 302, 4455, 1086]],
  ["ribbon", [2104, 1145, 5687, 1650]], ["title", [1514, 1528, 6262, 2432]], ["script", [2399, 2318, 5363, 2916]],
  ["line", [3007, 2916, 4769, 2923]], ["address", [2088, 3024, 5689, 3200]],
];
const [ix1, iy1, ix2, iy2] = [1514, 302, 6262, 3200];
const ox = (ix1 + ix2) / 2, oy = (iy1 + iy2) / 2;
const tf = ([a, b, c, d]) => [CX + (a - ox) * S, CY + (b - oy) * S, CX + (c - ox) * S, CY + (d - oy) * S];
const L = [
  ["shard-l", [0, 203, 710, 1013]],
  ["chuan-vi", [6605, 1021, 9612, 2425]],
  ...INFO.map(([id, b]) => [id, tf(b)]),
  ["table", [7077, 3308, 12598, 7087]], ["mascot", [8405, 879, 12203, 4368]], ["bowls", [7637, 3835, 12598, 6720]],
  ["lbl-hat-sen", [7740, 3993, 8745, 4342]], ["lbl-dau-den", [9537, 3684, 10615, 4005]], ["lbl-bot-loc-dua", [8441, 5091, 9916, 5604]], ["lbl-dau-ngu", [10805, 4387, 12420, 4833]],
  ["shard-r", [11462, 3051, 12598, 4109]], ["glow-light", [9984, 28, 12035, 1971]],
];
const comps = [];
for (const [id, b] of L) {
  const w = Math.max(1, Math.round((b[2] - b[0]) * K)), h = Math.max(1, Math.round((b[3] - b[1]) * K));
  const src = id === "@logo" ? "public/brand/logo-chinh-am.svg" : DIR + id + ".webp";
  const input = await sharp(src, { density: 400 }).resize(w, h, { fit: "fill" }).png().toBuffer();
  comps.push({ input, left: Math.round(b[0] * K), top: Math.round(b[1] * K) });
}
const flat = await sharp(DIR + "backdrop-2560.webp").resize(W, H, { fit: "cover" }).composite(comps).png().toBuffer();
// 1200×630 (≈1.905) — cắt đều trên dưới từ khung 16:9
const ch = Math.round(W * 630 / 1200);
const og = sharp(flat).extract({ left: 0, top: Math.round((H - ch) / 2), width: W, height: ch }).resize(1200, 630);
await og.clone().jpeg({ quality: 86, mozjpeg: true }).toFile("public/og-che-chut.jpg");
if (process.argv[2]) await og.clone().resize(800).jpeg({ quality: 80 }).toFile(process.argv[2]);
console.log("ok", tf([ix1, iy1, ix2, iy2]).map(Math.round));
