# Product

<!-- impeccable:product-schema 1 -->
<!-- Nguồn: CLAUDE.md (brief của chủ quán) + code trong web/. Phỏng vấn init ngày 2026-12-04 chưa được trả lời;
     các mục ghi "(suy ra)" là suy luận từ brief, chủ quán xác nhận hoặc sửa khi cần. -->

## Platform

web

## Users

- **Khách chính:** người trẻ 18–28 tuổi (Gen Z) ở Huế, nhất là quanh An Cựu. Họ mở web trên điện thoại để xem hôm nay ăn chè gì, đặt mang về hoặc giao tận nơi, hay rủ bạn ra quán ngồi.
- **Việc họ cần làm:** (1) đặt món online, (2) xem menu và giá, (3) đọc câu chuyện của quán.
- **Người vận hành:** 2 tài khoản admin (chủ quán/nhân viên) dùng `/admin` để sửa menu và nội dung, xem/đổi trạng thái đơn, cộng điểm tích lũy theo số điện thoại.

## Product Purpose

Website một trang của quán **Chè Chút**: kể lại chè Huế truyền thống theo kiểu Gen Z, có mascot Bé Chút dẫn dắt, giúp khách xem menu, bỏ giỏ và gửi đơn qua Zalo. Trang admin cho quán tự cập nhật menu, nội dung, đơn hàng và tích điểm mà không cần sửa code.

Thành công nghĩa là: khách hiểu menu trong vài giây, đặt được đơn từ điện thoại, nhớ thương hiệu (tên "Chút", Bé Chút) và ghé quán; quán tự vận hành nội dung được.

## Positioning

Chè Huế xưa trong chén nhỏ, vừa vặn ("một Chút"), kể lại bằng giọng trẻ và hệ thống tên gọi "Chút": **Chút Huế, Chút Bùi, Chút Mát, Chút Thanh, Mẹt Chút, Ngồi Chút**. Tên quán đọc lướt nghe như "Chờ Chút!". Định vị: chè Huế hiện đại cho giới trẻ.

## Operating Context

- 1 chi nhánh: 75 Võ Nguyên Giáp, An Cựu, Thừa Thiên Huế · mở cửa 8:00–22:00 · hotline/Zalo 086 550 7760.
- Kênh: Facebook và Instagram `@chechuthue`; Grab và ShopeeFood (chưa có link); quán tự giao.
- **Đặt món là luồng giả lập:** giỏ hàng → form (tên, SĐT, hình thức giao tận nơi / đến lấy / Ngồi Chút, địa chỉ, khoảng cách, ghi chú, size M/L, nóng/lạnh) → lưu đơn vào Supabase → mở `zalo.me/0865507760` và sao chép nội dung đơn để khách dán.
- Phí ship: dưới 5 km freeship; 5–15 km 30.000đ; trên 15 km không giao.
- Tích điểm: mua 5 ly tặng 1 ly; nhân viên cộng điểm theo số điện thoại. Tra cứu công khai chỉ trả số ly đã tích / còn thiếu.

## Capabilities and Constraints

- Stack: Next.js (App Router) + TypeScript + Tailwind CSS, GSAP/ScrollTrigger + Lenis, three.js (R3F), Supabase (Postgres, Auth, Storage). Deploy trên Vercel do chủ quán tự làm.
- Menu: 4 dòng × 5 món, giá mọi ly M 17.000đ / L 23.000đ; Set Chút mỗi dòng 89.000đ; Mẹt Chút 14 món 189.000đ (giá gốc 200.000đ). Không có topping, đồ uống hay món mùa ngoài menu.
- Bảo mật: RLS trên mọi bảng; public chỉ đọc menu/nội dung và tạo đơn; khoá service role chỉ ở server; rate-limit tra điểm và tạo đơn.
- Dữ liệu có fallback trong `web/src/data/` khi chưa nối Supabase.
- **Chưa quyết định:** tên miền chính thức; link Grab/ShopeeFood; ảnh thật cho 6 món (Đậu Ngự, Hạt Kê, Đậu Đen, Khoai Môn, Nhãn Nhục, Bưởi); danh sách 14 món Mẹt Chút là đoán từ `mâm.png`.

## Brand Commitments

- Tên **Chè Chút**, slogan **"Làm một Chút, mát lòng nhau!"**, handle `chechuthue`. Ra đời tháng 10/2026; sáng lập: Đoàn Phước Trường Hải và Trần Văn Mận.
- **Chỉ tiếng Việt.** Xưng "mình", gọi khách "bạn"; dí dỏm, câu ngắn, chơi chữ với "Chút" ("đợi Chút", "ghé Chút"). Câu dùng lại: "Tinh tuyển vị Huế", "Vị ngọt trong nét xưa", "Ghé Chút Nhé!", "Menu Chút Nè!".
- Mascot **Bé Chút** (nón lá, khăn đỏ, áo trắng; lầy, nhiều năng lượng) dẫn dắt suốt trang; ảnh cảm xúc trong `Mascot/4. Tách nền tạo dáng/` dùng đúng theo tên file.
- Màu và font lấy từ file nhận diện (chi tiết ở DESIGN.md); logo dương bản trên nền sáng, âm bản trên nền tối.
- Mô tả món chỉ dựa vào tên món, không bịa nguyên liệu.
- Asset gốc ngoài `web/` và `.claude/` là chỉ đọc.

## Evidence on Hand

- Ảnh ly chè: `45 degree/`, `topshot/` (14 ảnh mỗi bộ); poster `Bộ poster 1/`, `Bộ poster 2/`; album quán `Album ảnh/`; mascot `Mascot/`; `mâm.png`; ảnh nền sông Hương & cầu Trường Tiền.
- Video: TVC (YouTube `VvA0c4uldak`, có phụ đề in sẵn trong hình) và phỏng vấn khách hàng anh Phạm Ân (YouTube `Xht0QyR0s5s`). Đây là lời chứng thực thật duy nhất hiện có.
- **Không có:** số liệu bán hàng, đánh giá sao, báo chí, lời khen khách hàng ngoài video trên. Không bịa thêm.

## Product Principles

1. **Đặt món trước, trang trí sau** (suy ra): mọi phần đều dẫn về được menu và giỏ hàng; animation không được cản việc đặt món.
2. **Mobile là chính** (suy ra): khách mở từ điện thoại; mọi thứ phải dùng tốt ở 375px trước khi đẹp ở 1440px.
3. **Giọng "Chút" xuyên suốt:** chữ, tên gọi và phản ứng của Bé Chút luôn cùng một tính cách.
4. **Sự thật về món và giá:** giá, món, giờ mở cửa phải khớp quán; nội dung chưa chắc thì đánh dấu để chủ quán xác nhận.
5. **Chủ quán tự vận hành:** nội dung hay thay đổi phải sửa được trong `/admin`, không cần lập trình viên.

## Accessibility & Inclusion

- WCAG AA: chữ đạt tương phản, khu vực chạm tối thiểu 44px, điều hướng được bằng bàn phím, focus ring rõ.
- `prefers-reduced-motion: reduce` tắt autoplay, xoáy, parallax, ghim cuộn, nhưng nội dung vẫn đầy đủ.
- Mọi ảnh có `alt` tiếng Việt; kiểm tra hiển thị đúng dấu tiếng Việt ở mọi font.
