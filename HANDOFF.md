# HANDOFF — tiếp tục dự án Chè Chút (web + TVC)

> Đọc `../CLAUDE.md` trước (quy tắc dự án, nhận diện, cấu trúc trang). File này bổ sung những gì **đã chốt trong lúc làm** và **cách chạy lại phim TVC**, vì các thứ này không nằm trong code.
> Cập nhật: 16/12/2026 (TVC thay giọng Henry cảm xúc + YouTube mới). Tiến trình TVC chi tiết: `assets-processed/tvc/TIEN-TRINH-TVC.md`.
> 18/12: Poster in mới ở `../../Trần Văn Mận in/` (PDF, chỉ đọc). Đã thay lên web: `Poster chính.pdf` → `public/images/posters/sig-main-1812.webp` (Signature.tsx), `CTKM .pdf` → `promo-deal-ngot-ngao-1812.webp` (PromoPopup.tsx; poster "Ngồi Chút!" tập 5 đã ẩn khỏi popup — còn 1 ảnh, không có nút ‹ ›). Rộng 1100, xuất bằng PyMuPDF. Chưa dùng: `Pos nhí nhỏm.pdf`, `chut 9k.pdf` (voucher ShopeeFood 9K), `standee*.pdf` (bản in khổ đứng của cùng nội dung).
> 18/12: "Không gian nhà Chút" (NgoiChut.tsx + globals.css `.kg-*`): lưới 2 hàng × 3 ô trong một khung chữ nhật cố định; rê chuột → ô đó rộng ra ×2.4, hàng của nó cao ×1.6, các ô khác co lại (flex-grow), hiện nhãn tên ảnh. Tắt khi reduced-motion / màn cảm ứng. Sửa khung cắt ảnh Chén chè & ly + Mẹt Chút (thấy đủ ly logo và cả mẹt).
> 18/12: Giỏ hàng (`cart/store.ts`) lưu **sessionStorage** thay localStorage → mỗi lượt truy cập mới (tab/trình duyệt mới) giỏ trống; tải lại trang trong cùng tab vẫn giữ. Giỏ cũ trong localStorage tự bị xoá. `CartDrawer.tsx` thêm dòng "Xoá toàn bộ giỏ hàng" dưới danh sách món: bấm 1 lần → "Bấm lần nữa để xoá hết" (3 giây), bấm lần 2 mới xoá. Nút "Tiếp tục đặt chè" → "Thanh toán".
> 18/12: Tiêu đề Signature đổi "TINH TUYỂN VỊ HUẾ" → **"NGỌT NGÀO VỊ HUẾ"** cho khớp poster mới (`data/content.ts`; phụ đề "Vị ngọt trong nét xưa" giữ nguyên). Nếu đã nối Supabase và có dòng `site_content` key `signature` thì sửa thêm ở /admin.
> 18/12 rà logic web (poster/standee là mô phỏng, KHÔNG sửa ảnh, chỉ sửa web): Set Chút = **5 chén cỡ M, 79.000đ** (chủ chốt 18/12; mua lẻ 85.000đ, tiết kiệm 6.000đ; `MET_SMALL_PRICE`/`SET_CUPS`/`SET_ORIGINAL_PRICE` trong `data/menu.ts`, seed Supabase cũng 79000) — giá cũ 89.000đ đắt hơn mua lẻ; phần "Xem Chút" 1:37 là **viral clip** (không phải TVC) → giữ, chỉ đổi tên video thành "Viral clip Chè Chút" (`TvcSection.tsx`); Câu chuyện: "Ra đời giữa lòng Huế", tháng 10 nấu mẻ đầu – tháng 12 khai trương; Mẹt: "Chè Trái Cây Dầm Đường"; header "Bé Chút" → "Trang chủ"; giỏ: dòng "Trả tiền khi nhận chè hoặc tại quán — chưa cần trả online." dưới nút Thanh toán.

> 18/12 rà mobile 375px: sửa **tràn ngang 81px** (poster dòng xoay 3D ở Menu thò ra mép phải → trang bị thu nhỏ trên điện thoại) bằng `overflow-x-clip` cho `#menu`; ảnh mặt nạ kiến trúc `overlay/*-mask.webp` (chỉ giữ kênh alpha, alpha_quality 70: 600KB → 315KB); câu tính cách dòng chè 15px, tự xuống dòng trên mobile; dòng "Mua lẻ / Tiết kiệm" của Set không ngắt giữa chữ. Đã kiểm: vùng chạm ≥ 44px, chữ ≥ 14px, ô nhập 16px (iPhone không tự phóng to), bàn phím số cho SĐT.
> 18/12: Popup khuyến mãi dùng `CTKM (60x90) .pdf` (bản RGB, bỏ dòng "Giảm từ 15-50%" bị lặp) → `posters/promo-deal-ngot-ngao-1812b.webp`. Thêm dòng "Ấn vào vùng bất kỳ để đóng" dưới nút; ấn vào poster hoặc nền tối đều đóng popup. Thư mục "GỬI IN - CMYK" là bản in, không dùng cho web.
> 18/12: "Không gian nhà Chút" ẩn ảnh **Bốn dòng Chút** (`kg-tuong-poster`, poster trong ảnh ghi set 89k cũ). Lưới còn 5 ảnh: hàng trên Mặt tiền + Bên trong quán, hàng dưới Quầy chè + Chén chè & ly + Mẹt Chút; mobile vuốt 5 ảnh. File ảnh vẫn giữ trong `public/images/khong-gian/`.
> 18/12: Ngồi Chút mobile (< 768px): ảnh album 2:3 rộng `min(62vw, 340px, (100svh − header − 7rem) × 2/3)`, ảnh Không gian 4:3 rộng `min(84vw, (100svh − header − 7rem) × 4/3)` → luôn thấy trọn ảnh trong màn hình (trước ở khổ ~550px ảnh cao hơn màn hình).
> 18/12: 2 dải ảnh mobile ở Ngồi Chút (album + Không gian) **tự trượt chậm phải → trái, lặp vòng** (`src/lib/useAutoScroll.ts`, 28px/giây; danh sách render 2 lần, bản sau aria-hidden). Chạm / vuốt / lăn chuột / focus → dừng cho khách lướt nhanh, buông tay 2,2 giây thì trượt tiếp. Chỉ chạy khi dải đang trong màn hình và tab đang mở; tắt khi prefers-reduced-motion. Bỏ snap để trượt mượt.
> 18/12: nhãn "Best-seller" trên thẻ món (Menu.tsx) tăng 13px → 14px (icon sao 14px); ở 360px vẫn 1 dòng, không tràn.
---

## 1. Quy tắc làm việc (chủ quán đã dặn)

- Thư mục asset gốc ngoài `web/` là **chỉ đọc** — không sửa, xoá, đổi tên (kể cả `Update poster/`).
- Không dùng dịch vụ AI tạo ảnh/video trả phí. Footage/SFX miễn phí thì dùng được (chủ quán tự ghi nguồn).
- Giọng đọc ElevenLabs đã khoá — **không tạo lại** file giọng.
- Commit **chỉ các file của thay đổi đang làm**. Trong `web/` còn nhiều file đang sửa dở (Hero.tsx, NgoiChut.tsx, layout.tsx, content.ts, package.json…) — **không** gộp vào commit nếu không được yêu cầu.
- Remote: `origin` → GitHub `chechuthue`, nhánh `main`. Chủ quán tự deploy Vercel.
- Xem ảnh lớn: tạo bản preview ≤ 800px trước. Render chạy nền.
- Chạy `npm run build` khi dev server đang chạy sẽ ghi đè `.next` và làm hỏng dev server → build xong thì `rm -rf .next` rồi chạy lại `npm run dev`.

## 2. Những điều đã chốt

### Website
- **Ngay sau Banner** là phần `TvcBanner` (`src/components/sections/TvcBanner.tsx`): video TVC 50s, **không tiêu đề**, khung 16:9, thu nhỏ (cao ≤ 80% màn hình, viền `px-[6vw]`), tự phát không tiếng khi cuộn tới.
  - YouTube (Công khai, kênh TTH Studio, playlist "Video Chè Chút - Ẩm Thực Chè Huế", ảnh thu nhỏ `final/thumbnail_youtube_TVC_endcard.jpg`): **https://youtu.be/MR_HiJ24TME** — **bản 17/12: poster dòng chè mới (nền đỏ)** trên nền bản 16/12 giọng Henry cảm xúc (`final/TVC-henry-poster-1712.mp4`, bản upload `final/TVC Che Chut - khai truong - poster moi.mp4`; mGlug75IVQY = bản 16/12, đã ẩn (Không công khai) và bỏ khỏi playlist ngày 17/12). (hình = `# Update final/TVC.mp4` chốt 15/12, chỉ thay tiếng; lời giữ nguyên; câu chốt "Chút ngọt ngào, chút trầm tư, trọn vị Huế." hết ở 49,58s). File: `assets-processed/tvc/final/TVC-henry-cam-xuc.mp4`, bản upload <10 MB cùng thư mục. Dựng lại: `scripts/tvc_v11_vo_henry2.py`.
  - Ảnh chờ: `public/video/tvc-khai-truong-poster.jpg` (khung giây 45.5 của TVC.mp4 chốt).
- **Bật tiếng video → nhạc nền web tắt; tắt tiếng / dừng / xem xong → nhạc nền bật lại (fade).** Cơ chế: `AutoVideo` phát sự kiện `VIDEO_SOUND_EVENT` (`src/lib/sound.ts`) với `{id, loud}`; `BgMusic` gom các video đang "loud" và nhường chỗ. Áp dụng cho mọi video YouTube trên trang.
- Phần **"Xem Chút"** (`TvcSection.tsx`) và **"Khách nói Chút"** (`KhachNoiChut.tsx`) giữ **nguyên như bản đã commit** — không đổi video ở hai phần này.
- Video YouTube cũ, web không dùng nữa: `v-TwfvdrjsQ` (bản chốt 15/12, giọng Henry cũ), `VYcyEdoOuGc` (TVC trước vòng 2), `uIAKcx3DaLo` (bản còn dải đen), `otUvRXB2hgg` (riêng tư, trước khi sửa phụ đề).

- **Hiệu ứng lấy từ TVC (15/12):** (1) Màn hình chờ `ui/Splash.tsx`: giọt chè rơi → tia bắn + gợn sóng + mặt nước loang → logo nổi lên (CSS `.sp-*` trong `globals.css`; xem lại bằng `?splash`). (2) Menu: `menu/LinePosters.tsx` — 4 poster dòng xoay 3D, poster giữa có dải sáng quét; bấm/vuốt → đổi bộ lọc dòng; "Tất cả" thì tự xoay 3.6s khi trong màn hình. Cả hai tắt chuyển động khi prefers-reduced-motion.

### TVC v11 (50s, 1920×1080, 30fps, 16:9 full khung — không dải đen)
- Có **2 bản**, đều đã duyệt:
  - `web/assets-processed/tvc/v11/` — bản poster cũ (4 poster nền kem/đỏ).
  - `web/assets-processed/tvc/v11-poster-moi/` — **bản đang dùng trên web**: chỉ thay 4 poster dòng chè bằng `Update poster/1–4.jpg` (1 = Chút Huế, 2 = Chút Mát, 3 = Chút Bùi, 4 = Chút Thanh). Thứ tự xuất hiện trong phim: Huế → Bùi → Mát → Thanh.
- **Phụ đề**: font Sauber 58px, `top:840px` — nằm trong vùng title-safe 80% (x 192–1728, y 108–972). Chữ "Huế" mở đầu ở `left:210px`. Mọi chữ phải nằm trong title-safe.
- **Endcard**: Bé Chút nằm *sau* shape (không lộ mép cắt eo), lóe sáng trên ly giống banner web (flare `k-glow.webp` nhấp nháy + dải sáng kem quét qua ly, lặp 3 lần). SĐT `086 550 7760` Gilroy 600 40px, khung viền vàng `#F2C46B` 2px bo 14px.
- **Âm thanh**: nhạc + giọng + ambience (chim, sông, gió, chuông, shimmer…), ducking mềm, loudnorm −14 LUFS. Ambience ở cảnh ao sen đã bỏ theo góp ý.
- Giờ mở cửa: **8:00 – 22:00** (chủ quán chốt 18/12) — thống nhất web, TVC, poster, standee.

## 3. Cách sửa và render lại TVC

Công cụ: HyperFrames **0.9.107** (`npx --yes hyperframes@0.9.107 …`), ffmpeg ở `C:\Program Files\Shutter Encoder\Library\ffmpeg.exe`.

**Bản v11 (poster cũ)** — sinh từ script:
```bash
cd web/scripts
python tvc_v11_prep.py none     # chỉ khi đổi âm thanh/asset (trộn lại audio)
python tvc_v11_leak.py          # chỉ khi đổi lớp light leak
python tvc_v11.py               # sinh film/index.html + compositions/*.html ("ok 7 scenes")
cd ../assets-processed/tvc/v11/film
npx --yes hyperframes@0.9.107 check --json         # phải ok: true
npx --yes hyperframes@0.9.107 snapshot --at "3.5,7.2,24.5,46"   # xem khung hình
npx --yes hyperframes@0.9.107 render -o ../tvc-v11.mp4 -q delivery   # ~6 phút
```

**Bản poster mới** — là *bản chép* của `v11/film` với 4 poster thay trong `film/assets/img/`:
- `p-{hue,bui,mat,thanh}.webp` 1306×2000 (thẻ poster) và `pb-{…}.jpg` (nền mờ: scale 1920, crop 1080 giữa, gblur 46, brightness −0.16).
- **Lưu ý:** chạy `tvc_v11.py` chỉ ghi vào `v11/film`. Muốn sửa bản poster mới thì sửa script → chạy → chép lại `v11/film` sang `v11-poster-moi/film` (trừ thư mục `.hyperframes`) → thay lại 4 poster như trên → render trong `v11-poster-moi/film` ra `../tvc-v11-poster-moi.mp4`.

**Xuất thêm:**
```bash
F="/c/Program Files/Shutter Encoder/Library/ffmpeg.exe"
# bản điện thoại 720p
"$F" -y -i in.mp4 -vf scale=1280:720 -c:v libx264 -crf 25 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart out-dien-thoai.mp4
# bản upload YouTube < 10 MB (2-pass, 1350k)
"$F" -y -i in.mp4 -c:v libx264 -preset slow -b:v 1350k -pass 1 -an -f null NUL
"$F" -y -i in.mp4 -c:v libx264 -preset slow -b:v 1350k -maxrate 2500k -bufsize 5000k -pass 2 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart upload.mp4
```

Quy tắc khi sửa composition (HyperFrames): timeline GSAP `paused`, không `repeat:-1`, không tween transform lên phần tử đã có CSS transform, mọi phần tử có thời gian dùng `class="clip"` + `data-start`/`data-duration`.

## 4. Việc còn mở
- Đổi link "Xem Chút" sang bản mới hay không — chưa có yêu cầu, đang giữ nguyên.
- Hai video cũ trên YouTube (`uIAKcx3DaLo`, `otUvRXB2hgg`) chủ quán tự xoá nếu muốn.

### 21/12 — Benchmark website (skill website-benchmark)
- Rà chechuthue.vercel.app (1440/390px), so với 8 web: Phúc Long, Highlands, ToCoToCo, Katinat, Milk Bar, sweetgreen, Little Moons, Ben & Jerry's (bị chặn 403). Điểm Chè Chút 7,0/10, đứng đầu nhóm.
- Đầu ra trong `docs/benchmark/`: `benchmark-report.html` (12 vấn đề + lộ trình), `research-brief.html`, `component-kit.html`, `BUILD-PROMPT.md`, `shots/`. Có bản artifact riêng tư "Chè Chút: benchmark website".
- Chưa sửa gì trên web. Việc cần chủ quán xác nhận: địa chỉ hành chính sau 2025 (còn ghi "Thừa Thiên Huế"), handle TikTok, place ID/toạ độ Google Maps, có nhận chuyển khoản QR không.
- Game "Chút Bay" vẫn dừng như cũ (chưa xử lý sprite, chưa lấy nền tối).

### 21/12 — Sửa web theo benchmark #1–#6 (CHƯA commit, chờ "Đẩy lên đi")
- #1 Địa chỉ: "Thừa Thiên Huế" → "TP. Huế" (`SITE.street/ward/city/address` trong `src/data/content.ts`, footer, JSON-LD `addressRegion: "Huế"`). TODO chủ quán: tên phường.
- #6 TikTok `https://www.tiktok.com/@chuhaimaygiat` (`SITE.tiktok`, icon `IconTikTok`); footer theo thứ tự TikTok · Facebook · Zalo · Instagram; thêm vào JSON-LD `sameAs`.
- #3 `src/components/ui/OpenStatus.tsx`: chip "Đang mở / Đã đóng" theo giờ Asia/Ho_Chi_Minh (render sau mount); nút "Chỉ đường tới quán" (`SITE.directions`, Google Maps dir) ở footer.
- #2 `src/components/ui/MobileActionBar.tsx` (< md): Menu · Đặt Zalo · Gọi · Chỉ đường; tự ẩn khi giỏ có món (nhường MobileCartBar) hoặc giỏ đang mở. Bong bóng chat Zalo ẩn trên mobile; nút lên đầu trang nằm trên thanh (bottom 88px).
- #4 `src/components/ui/PrivacyDialog.tsx` (dialog, mở bằng `[data-privacy-open]`), ghi chú dưới ô SĐT ở form đặt chè + Tích điểm (`aria-describedby`), link "Quyền riêng tư" cuối footer. Căn cứ Luật 91/2025 + NĐ 356/2025.
- #5 Form: bỏ ô gõ km → 3 mức `near / mid / unsure` (`SHIP_ZONES`, `quoteZone` trong `src/lib/shipping.ts`; "Không chắc" = nhà Chút báo phí qua Zalo, tổng ghi "chưa gồm ship"); chọn giờ lấy mỗi 15' khi "Đến lấy" (`pickupSlots`); dòng thanh toán "chuyển khoản QR hoặc tiền mặt". Zod `zone`/`pickupTime` trong `src/lib/order.ts`; API `distance_km` để null, mức ship + giờ lấy ghi vào `note`.
- README mục 7 thêm TODO: phường, place ID, duyệt chính sách, thông báo TMĐT (Luật 122/2025), ảnh QR.
- Kiểm tra: tsc + eslint sạch, `npm run build` pass, test trình duyệt 375 và 1440 (không cuộn ngang). 2 đơn thử tên "Test" (#CXBE3AE, #CXBE3UN) có thể đã vào Supabase — xoá trong /admin.
- File cần commit: src/data/content.ts, src/components/ui/{Icons,OpenStatus,MobileActionBar,PrivacyDialog,ChatBubble}.tsx, src/components/sections/{Footer,Loyalty}.tsx, src/components/cart/CartDrawer.tsx, src/lib/{order,shipping}.ts, src/app/api/orders/route.ts, src/app/page.tsx, README.md, HANDOFF.md, và CHỈ phần JSON-LD của src/app/layout.tsx (file có thay đổi khác đang làm dở → `git add -p`).
- Benchmark: thêm mục "Màn đầu của đối thủ" vào docs/benchmark/benchmark-report.html (shots/comp, Ben & Jerry's 403); artifact đã cập nhật.
