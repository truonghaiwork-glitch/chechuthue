# Chè Chút — website

One-page công khai (Hero vòng ly chè, poster, Signature, câu chuyện, menu, Mẹt Chút, Ngồi Chút, tích điểm, đặt chè) và trang quản trị `/admin`.
Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger · Lenis · three.js (@react-three/fiber) · Supabase.

> **Đặt món là luồng giả lập:** bấm “Đặt qua Zalo” → đơn được lưu vào Supabase (nếu đã nối) → nội dung đơn được sao chép → mở `https://zalo.me/0865507760`. Khách dán vào Zalo rồi gửi (Zalo không hỗ trợ điền sẵn tin nhắn).

## 1. Chạy trên máy

```bash
cd web
npm install
npm run dev        # http://localhost:3000
npm run build      # kiểm tra trước khi deploy
```

Chưa có `.env.local` thì trang vẫn chạy đầy đủ bằng dữ liệu mẫu trong `src/data/` (menu, nội dung). Tra cứu điểm trả số minh hoạ, đơn hàng không được lưu.

## 2. Nối Supabase

1. Tạo project tại supabase.com.
2. **SQL Editor** → chạy lần lượt `supabase/schema.sql`, `supabase/policies.sql`, `supabase/seed.sql`.
3. **Authentication → Providers → Email**: tắt **Allow new users to sign up** (tắt đăng ký).
4. **Authentication → Users → Add user**: tạo 2 tài khoản admin (email + mật khẩu, tick *Auto confirm*).
5. Cấp quyền admin cho 2 tài khoản (SQL Editor):
   ```sql
   insert into public.admins (user_id, email)
   select id, email from auth.users where email in ('admin1@email.com', 'admin2@email.com');
   ```
6. **Project Settings → API**: sao chép URL, `anon` key, `service_role` key vào `web/.env.local` (theo mẫu `.env.example`).

Bảo mật: mọi bảng bật Row Level Security. Public chỉ đọc menu/nội dung và tạo đơn; bảng tích điểm không có quyền public — tra cứu đi qua `/api/loyalty/lookup` (server, có rate-limit) và chỉ trả số ly. Khoá `SUPABASE_SERVICE_ROLE_KEY` chỉ dùng ở server, **không** đặt tiền tố `NEXT_PUBLIC_`.

## 3. Deploy lên Vercel

1. Đưa thư mục `web/` lên GitHub (hoặc dùng `vercel` CLI trong thư mục `web/`).
2. Vercel → **Add New Project** → chọn repo; nếu repo chứa cả thư mục gốc thì đặt **Root Directory = `web`**.
3. **Environment Variables**: thêm các biến trong `.env.example` (URL, anon key, service role key, `NEXT_PUBLIC_SITE_URL` = domain thật).
4. Deploy. Sau khi có domain, cập nhật `NEXT_PUBLIC_SITE_URL` rồi redeploy để SEO/Open Graph đúng.

## 4. Quản trị (`/admin`)

- **Đơn hàng:** xem đơn mới nhất, lọc và đổi trạng thái (Mới → Đã xác nhận → Đang làm → Đang giao → Hoàn tất / Huỷ).
- **Menu:** sửa tên, mô tả, giá M/L, nóng/lạnh, Signature, ẩn/hiện, thay ảnh (upload lên Storage bucket `images`); sửa tên/giá/ảnh Set Chút từng dòng.
- **Nội dung:** sửa chữ từng phần trang, các chương câu chuyện, giá + danh sách 14 món Mẹt Chút.
- **Tích điểm:** cộng ly theo SĐT, đánh dấu đã đổi ly tặng (trừ 5 ly).

Trang chủ tự làm mới dữ liệu mỗi 60 giây.

## 5. Ảnh & font

- `npm run images` — chạy lại pipeline ảnh (sharp): đọc asset gốc ở thư mục cha (chỉ đọc), xuất WebP vào `public/images/`.
- `python scripts/remove-bg.py` (chạy từ thư mục gốc `WEB/`) — tách nền lại `Mascot/Hero.png` bằng rembg `birefnet-general`, xuất bản đầy đủ vào `assets-processed/hero-cutout.png`.
- `python scripts/subset-fonts.py` — subset Shantell Sans / SVN-Gilroy / Alegreya Sans (Latin + tiếng Việt) thành WOFF2 trong `src/fonts/`.
- `npm run seed` — sinh lại `supabase/seed.sql` từ `src/data/menu.ts`.
- Ảnh động phần "Một Chút Vui" (`Ảnh động/2.gif`, `5.gif`) được chuyển sang MP4 lặp vòng + ảnh tĩnh trong `public/images/vui/` bằng ffmpeg:
  `ffmpeg -stream_loop 5 -i "../Ảnh động/2.gif" -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart -an public/images/vui/chut-vui-2.mp4`

**Âm thanh:** các hiệu ứng (bấm nút, thêm vào giỏ, mở giỏ, đặt đơn xong, kéo vòng ly, màn hình chờ mở) được tổng hợp trực tiếp bằng Web Audio trong `src/lib/sound.ts` — không có file âm thanh. Khách bật/tắt bằng nút loa trên header. Thêm `data-sound="off"` vào nút nào muốn im lặng.

## 6. Animation & hiệu năng

- Hero: vòng ly elip (spring STIFF 95, giảm chấn tới hạn, 3 substep), rê chuột/kéo/fling/phím mũi tên, autoplay 5 giây (dừng khi tương tác), glint khi đổi ly, con trỏ “Kéo/Xem”. Ly dùng DOM transform để điều khiển blur và z-index theo độ sâu; lớp hạt 3D phía sau dùng three.js, tải lười, dừng render khi ra khỏi màn hình/tab ẩn, DPR ≤ 2.
- `prefers-reduced-motion: reduce` → tắt autoplay, xoáy, parallax, ghim cuộn; nội dung vẫn đầy đủ.
- Đo trên bản build local: LCP ≈ 0.2 s, CLS ≈ 0.007, không cuộn ngang ở 375px/1440px.

## 7. TODO — chủ quán xác nhận

- [ ] Link **Grab** và **ShopeeFood** (`NEXT_PUBLIC_GRAB_URL`, `NEXT_PUBLIC_SHOPEEFOOD_URL`) — đang trống nên nút bị ẩn.
- [ ] Ảnh chụp cho 6 món chưa có ảnh trong `45 degree/` và `topshot/`: **Đậu Ngự, Hạt Kê, Đậu Đen, Khoai Môn, Nhãn Nhục, Bưởi** (đang hiện ô minh hoạ). Upload qua `/admin/menu`.
- [ ] Ghép ảnh ↔ món do agent đoán bằng mắt (vd. ảnh 45° số 8 = Hoa Cau, số 14 = Đậu Xanh Đánh; Thạch Xương Xáo dùng ảnh sương sáo) — kiểm tra lại trong `/admin/menu` hoặc `scripts/optimize-images.mjs`.
- [ ] 14 món của Mẹt Chút (đoán từ `mâm.png`).
- [ ] Mô tả từng món và câu “tính cách” từng dòng do agent viết — sửa trong `/admin/menu`.
- [ ] Domain chính thức (`NEXT_PUBLIC_SITE_URL`).
- [ ] Thư mục `Thẻ tích điểm/` không có trong asset gửi kèm — thẻ tích điểm đang được dựng bằng code theo màu thương hiệu.
- [ ] Rate-limit hiện lưu trong bộ nhớ từng instance; nếu bị spam nhiều có thể chuyển sang Upstash/Vercel KV.
- [ ] **Địa chỉ (21/12):** web đã đổi "Thừa Thiên Huế" → "TP. Huế" (Huế là thành phố trực thuộc TW từ 01/01/2025). Cần xác nhận **tên phường** sau đợt sắp xếp 2025 (đang giữ "An Cựu") — sửa `street/ward/city` trong `src/data/content.ts`.
- [ ] **Place ID Google Maps** của quán để nút "Chỉ đường" trỏ đúng ghim (`SITE.directions`, hiện tìm theo tên + địa chỉ).
- [ ] **Quyền riêng tư:** duyệt nội dung hộp "Quyền riêng tư" (`src/components/ui/PrivacyDialog.tsx`, căn cứ Luật 91/2025/QH15 + Nghị định 356/2025/NĐ-CP).
- [ ] **Thông báo website TMĐT:** hỏi Sở Công Thương / online.gov.vn xem web có đặt hàng có cần thông báo theo Luật Thương mại điện tử 122/2025 (hiệu lực 01/07/2026) không.
- [ ] **QR chuyển khoản:** web đang ghi "chuyển khoản QR hoặc tiền mặt khi nhận"; nếu muốn hiện mã VietQR ở màn đặt xong thì gửi số tài khoản/ảnh QR.
