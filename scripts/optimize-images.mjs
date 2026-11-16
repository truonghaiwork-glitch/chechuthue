// Pipeline ảnh Chè Chút: đọc asset gốc (CHỈ ĐỌC) ở thư mục cha, xuất WebP vào public/images.
// Chạy từ web/:  node scripts/optimize-images.mjs   (hoặc npm run images)
// next/image sẽ tự tạo thêm biến thể AVIF/WebP theo kích thước màn hình khi chạy trên Vercel.
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(WEB, "..");
const PUB = path.join(WEB, "public");
const IMG = path.join(PUB, "images");
sharp.cache(false);
sharp.concurrency(2);

const src = (...p) => path.join(ROOT, ...p);
const out = async (...p) => {
  const f = path.join(IMG, ...p);
  await fs.mkdir(path.dirname(f), { recursive: true });
  return f;
};
const exists = (f) => fs.access(f).then(() => true, () => false);

async function webp(input, output, { width, height, quality = 80, trim = false, fit = "inside" } = {}) {
  let img = sharp(input, { limitInputPixels: false });
  if (trim) img = img.trim({ threshold: 1 });
  if (width || height) img = img.resize({ width, height, fit, withoutEnlargement: true });
  await img.webp({ quality, alphaQuality: 90, effort: 5 }).toFile(output);
}

// Ảnh ly chè: số thứ tự file gốc → slug món (đối chiếu bằng mắt với Menu.png và mâm.png)
export const BOWL_45 = {
  1: "dau-xanh", 2: "hat-sen-long-nhan", 3: "bap-con-hen", 4: "dau-van", 5: "suong-sao",
  6: "bot-loc-heo-quay", 7: "chuoi", 8: "hoa-cau", 9: "hat-sen", 10: "khoai-tia",
  11: "bot-loc-dau-xanh", 12: "dau-do", 13: "trai-cay", 14: "dau-xanh-danh",
};
export const BOWL_TOP = {
  1: "dau-xanh-danh", 2: "trai-cay", 3: "dau-do", 4: "bot-loc-dau-xanh", 5: "dau-xanh",
  6: "hat-sen-long-nhan", 7: "bap-con-hen", 8: "dau-van", 9: "suong-sao", 10: "bot-loc-heo-quay",
  11: "chuoi", 12: "hat-sen", 13: "hoa-cau", 14: "khoai-tia",
};
// Ảnh 45° bổ sung (đặt tên theo món) → slug
export const BOWL_45_NAMED = {
  "Chè đậu ngự": "dau-ngu", "Chè đậu đen": "dau-den", "Chè khoai môn": "khoai-mon",
  "Chè nhãn nhục": "nhan-nhuc", "Chè bưởi": "buoi", "Chè kê": "hat-ke",
};
// bản typo mới nhất chủ quán cập nhật (16/11)
const TYPO = { "chút huế typo_1.svg": "typo-hue.svg", "Chút bùi typo.svg": "typo-bui.svg", "Chút mát typo_1.svg": "typo-mat.svg", "chú thanh typo.svg": "typo-thanh.svg" };
const MASCOT = {
  "Cảm xúc khi ăn chè": "an-che",
  "Nhân vật chỉ 1 tay lên trời": "chi-len-troi",
  "Nhân vật chỉ tay lên trên": "chi-len-tren",
  "Nhân vật chỉ tay sang trái": "chi-sang-trai",
  "Nhân vật cầm ly chè tạo dáng": "cam-ly-che",
  "Nhân vật cầm ly chè vào tạo dáng chu miệng, góc trên xuống": "chu-mieng",
  "Nhân vật dễ thương": "de-thuong",
  "Nhân vật ngạc nhiên": "ngac-nhien",
  "Nhân vật tạo hình gồng cơ bắp": "gong-co",
  "Nằm ở gần cuối trang, Call to action Đặt Chè": "cta-dat-che",
  "Đây là hành động signature của nhân vật Mascot": "signature",
};
const BRAND = {
  "Logo chính 1_Dương bản.svg": "logo-chinh-duong.svg",
  "Logo chính 1_Âm bản.svg": "logo-chinh-am.svg",
  "Logo phụ_Dương bản.svg": "logo-phu-duong.svg",
  "Logo phụ_Âm bản.svg": "logo-phu-am.svg",
  "Pattern lẻ đỏ.svg": "pattern-le-do.svg",
  "Pattern lẻ trắng.svg": "pattern-le-trang.svg",
  "Pattern Full đỏ.svg": "pattern-full-do.svg",
  "Pattern Full trắng.svg": "pattern-full-trang.svg",
};

async function run(label, jobs) {
  const t = Date.now();
  for (const j of jobs) await j();
  console.log(`✓ ${label} (${jobs.length}) ${((Date.now() - t) / 1000).toFixed(1)}s`);
}

const only = process.argv[2];
const want = (k) => !only || only === k;

if (want("brand")) {
  await fs.mkdir(path.join(PUB, "brand"), { recursive: true });
  for (const [a, b] of Object.entries(BRAND)) await fs.copyFile(src(a), path.join(PUB, "brand", b));
  for (const [a, b] of Object.entries(TYPO)) await fs.copyFile(src("Typo menu món", a), path.join(PUB, "brand", b));
  console.log("✓ brand svg + typo");
}

if (want("bowls")) {
  await run("bowls 45°", Object.entries(BOWL_45).map(([n, slug]) => async () =>
    webp(src("45 degree", `${n}.png`), await out("bowls", `${slug}.webp`), { width: 720, trim: true, quality: 82 })));
  await run("bowls 45° (bổ sung)", Object.entries(BOWL_45_NAMED).map(([n, slug]) => async () => {
    const file = src("45 degree", `${n}.png`);
    if (await exists(file)) await webp(file, await out("bowls", `${slug}.webp`), { width: 720, trim: true, quality: 82 });
  }));
  await run("topshot", Object.entries(BOWL_TOP).map(([n, slug]) => async () =>
    webp(src("topshot", `${n}.png`), await out("topshot", `${slug}.webp`), { width: 520, trim: true, quality: 82 })));
}

if (want("hero")) {
  const cut = path.join(WEB, "assets-processed", "hero-cutout.png");
  const input = (await exists(cut)) ? cut : src("Mascot", "Hero.png");
  await run("hero", [640, 1280, 1920].map((w) => async () =>
    webp(input, await out("hero", `be-chut-${w}.webp`), { width: w, trim: true, quality: 84 })));
}

if (want("mascot")) {
  await run("mascot", Object.entries(MASCOT).map(([name, slug]) => async () =>
    webp(src("Mascot", "4. Tách nền tạo dáng", `${name}.png`), await out("mascot", `${slug}.webp`), { height: 960, width: 960, trim: true, quality: 82 })));
}

if (want("story")) {
  // 30 frame: cắt theo hộp bao chung để khung hình không bị nhảy
  const dir = src("Mascot", "3. GIF", "Tách nền");
  let box = null;
  for (let i = 0; i < 30; i++) {
    const { info } = await sharp(path.join(dir, `${i}.png`)).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
    const l = -info.trimOffsetLeft, t = -info.trimOffsetTop;
    const b = { l, t, r: l + info.width, btm: t + info.height };
    box = box ? { l: Math.min(box.l, b.l), t: Math.min(box.t, b.t), r: Math.max(box.r, b.r), btm: Math.max(box.btm, b.btm) } : b;
  }
  await run("story frames", Array.from({ length: 30 }, (_, i) => async () => {
    await sharp(path.join(dir, `${i}.png`), { limitInputPixels: false })
      // chỉ giữ nửa người trên (58% phía trên) vì phần Câu chuyện hiển thị bán thân, xuất nét cho màn hình retina
      .extract({ left: box.l, top: box.t, width: box.r - box.l, height: Math.round((box.btm - box.t) * 0.58) })
      .resize({ height: 1300 })
      .webp({ quality: 76, alphaQuality: 85, effort: 5 })
      .toFile(await out("story", `ban-than-${i}.webp`));
  }));
  await webp(src("Perfume River & Truong Tien Bridge.jpg"), await out("story", "song-huong.webp"), { quality: 82 });
  console.log("frame box", box);
}

if (want("posters")) {
  const jobs = [];
  for (let i = 1; i <= 4; i++) {
    for (const w of [640, 1280]) jobs.push(async () =>
      webp(src("Bộ poster 2", `Pos ${i}.jpg`), await out("posters", `p2-${i}-${w}.webp`), { width: w, quality: 80 }));
    jobs.push(async () => webp(src("Bộ poster 1", `pos ${i}.png`), await out("posters", `p1-${i}.webp`), { width: 1100, quality: 80 }));
  }
  jobs.push(async () => webp(src("Bộ poster 1", "Poster chính.png"), await out("posters", "p1-main.webp"), { width: 1400, quality: 82 }));
  jobs.push(async () => webp(src("mâm.png"), await out("met", "mam.webp"), { width: 1400, trim: true, quality: 84 }));
  jobs.push(async () => {
    await sharp(src("Bộ poster 2", "Pos 4.jpg"), { limitInputPixels: false })
      .resize({ width: 1200, height: 630, fit: "cover", position: "north" })
      .jpeg({ quality: 82 }).toFile(path.join(PUB, "og.jpg"));
  });
  await run("posters + mâm + og", jobs);
}

if (want("card")) {
  await webp(src("business_card_mockup.png"), await out("loyalty", "the-tich-diem.webp"), { width: 1200, trim: true, quality: 85 });
  // 2 mặt thẻ tích điểm (mockup dựng bằng CSS)
  for (const [n, slug] of [["Tích điểm 1.png", "the-mat-truoc"], ["Tích điểm 2.png", "the-mat-sau"]]) {
    const name = (await fs.readdir(ROOT)).find((x) => x.normalize("NFC") === n.normalize("NFC"));
    if (name) await webp(src(name), await out("loyalty", slug + ".webp"), { width: 1063, quality: 88 });
  }
  console.log("✓ thẻ tích điểm");
}

if (want("album")) {
  const files = (await fs.readdir(src("Album ảnh"))).filter((f) => /^ChuHai/.test(f))
    .sort((a, b) => parseInt(a.match(/\((\d+)/)[1]) - parseInt(b.match(/\((\d+)/)[1]));
  await run("album", files.map((f, i) => async () =>
    webp(src("Album ảnh", f), await out("album", `album-${String(i + 1).padStart(2, "0")}.webp`), { width: 1100, quality: 78 })));
}
