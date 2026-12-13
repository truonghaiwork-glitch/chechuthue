// Ghép các lớp banner khai trương (public/images/banner/kt) thành một ảnh phẳng 16:9 cho màn hình chờ.
// Toạ độ lấy đúng như Banner.tsx (khung 12598×7087). Chạy: node scripts/flatten-banner.mjs
import sharp from "sharp";
const W = 1920, H = 1080, K = W / 12598;
const DIR = "public/images/banner/kt/";
const L = [
  ["shard-l", [0, 203, 710, 1013]],
  ["chuan-vi", [6605, 1021, 9612, 2425]],
  ["@logo", [3568, 302, 4455, 1086]],
  ["ribbon", [2104, 1145, 5687, 1650]], ["title", [1514, 1528, 6262, 2432]], ["script", [2399, 2318, 5363, 2916]],
  ["line", [3007, 2916, 4769, 2923]], ["address", [2088, 3024, 5689, 3200]],
  ["badge-hue", [2254, 3389, 3238, 3733]], ["badge-bui", [4721, 3389, 5737, 3733]], ["badge-mat", [2164, 5017, 3327, 5367]], ["badge-thanh", [4564, 5014, 5894, 5370]],
  ...["hue", "bui", "mat", "thanh"].flatMap((c) => [0, 1, 2, 3, 4].map((i) => [`col-${c}-${i}`, null])),
  ["table", [7077, 3308, 12598, 7087]], ["mascot", [8405, 879, 12203, 4368]], ["bowls", [7637, 3835, 12598, 6720]],
  ["lbl-hat-sen", [7740, 3993, 8745, 4342]], ["lbl-dau-den", [9537, 3684, 10615, 4005]], ["lbl-bot-loc-dua", [8441, 5091, 9916, 5604]], ["lbl-dau-ngu", [10805, 4387, 12420, 4833]],
  ["shard-r", [11462, 3051, 12598, 4109]], ["glow-light", [9984, 28, 12035, 1971]],
];
// toạ độ các dòng món (giống MENU trong Banner.tsx)
const COLS = {
  hue: [1708, 3584, [[3802, 3990], [4042, 4250], [4286, 4478], [4526, 4718], [4770, 4958]]],
  bui: [4184, 5460, [[3821, 4009], [4061, 4253], [4305, 4497], [4545, 4721], [4789, 4961]]],
  mat: [1708, 3672, [[5409, 5613], [5665, 5853], [5905, 6109], [6145, 6337], [6389, 6581]]],
  thanh: [4186, 6270, [[5409, 5617], [5653, 5861], [5897, 6073], [6141, 6313], [6377, 6557]]],
};
const comps = [];
for (const [id, b0] of L) {
  let b = b0;
  if (!b) { const [, c, i] = id.split("-"); const [x1, x2, rows] = COLS[c]; b = [x1, rows[i][0], x2, rows[i][1]]; }
  const w = Math.max(1, Math.round((b[2] - b[0]) * K)), h = Math.max(1, Math.round((b[3] - b[1]) * K));
  const src = id === "@logo" ? "public/brand/logo-chinh-am.svg" : DIR + id + ".webp";
  const input = await sharp(src, { density: 300 }).resize(w, h, { fit: "fill" }).png().toBuffer();
  comps.push({ input, left: Math.round(b[0] * K), top: Math.round(b[1] * K) });
}
const base = sharp(DIR + "backdrop-2560.webp").resize(W, H, { fit: "cover" });
const flat = await base.composite(comps).png().toBuffer();
await sharp(flat).webp({ quality: 82 }).toFile("public/images/banner/banner-flat-1920.webp");
await sharp(flat).resize(1280).webp({ quality: 80 }).toFile("public/images/banner/banner-flat-1280.webp");
await sharp(flat).resize(700).jpeg({ quality: 80 }).toFile(process.argv[2] ?? "banner-flat-preview.jpg");
console.log("ok");
