# Sitemap — Chè Chút

Tên miền mặc định: `https://chechuthue.vercel.app` (đổi bằng biến `NEXT_PUBLIC_SITE_URL`).

## 1. Sơ đồ tổng

```
chechuthue.vercel.app
│
├── /                          Trang chủ (one-page, công khai, được index)
│   ├── #banner           Banner "Tưng bừng khai trương"        [menu: "Trang chủ"]
│   ├── #tvc-khai-truong  TVC khai trương 50s
│   │   (#top — Hero Bé Chút + vòng ly chè 3D: đang ẩn, SHOW_HERO = false)
│   ├── #menu         Menu Chút Nè! — 4 poster dòng xoay 3D, lọc theo dòng, nóng/lạnh   [menu: "Menu"]
│   │   ├── #dong-hue      Chút Huế   (5 món + Set Chút Huế, 79.000đ)
│   │   ├── #dong-bui      Chút Bùi   (5 món + Set Chút Bùi, 79.000đ)
│   │   ├── #dong-mat      Chút Mát   (5 món + Set Chút Mát, 79.000đ)
│   │   └── #dong-thanh    Chút Thanh (5 món + Set Chút Thanh, 79.000đ)
│   ├── #met-chut     Mẹt Chút — mẹt lớn 14 món, 189.000đ (giá gốc 200.000đ)
│   ├── #signature    Tinh tuyển vị Huế — 5 món Signature
│   ├── #khach-noi    Khách nói Chút — video cảm nhận
│   ├── #cau-chuyen   Chuyện nhà Chút — câu chuyện, sông Hương  [menu: "Câu chuyện"]
│   ├── #tvc          Xem Chút — viral clip 1:37
│   ├── #chut-vui     Một Chút Vui — ảnh khách tại quán
│   ├── #ngoi-chut    Ngồi Chút — không gian quán              [menu: "Không gian"]
│   ├── #tich-diem    Tích điểm — mua 5 tặng 1, tra cứu SĐT
│   ├── #dat-che      Đặt Chè — call to action
│   └── #lien-he      Footer — địa chỉ, giờ mở cửa 8:00 – 22:00, bản đồ   [menu: "Liên hệ"]
│
│   Lớp nổi trên trang chủ (không phải trang riêng):
│   ├── Màn hình chờ (lần đầu mỗi phiên, ?splash để xem lại)
│   ├── Giỏ hàng (drawer) → form đặt món → mở Zalo
│   ├── Mini game Chút Bay (nút GAME trên header) + bảng xếp hạng
│   ├── Popup voucher 9K ShopeeFood
│   ├── Bé Chút đồng hành (mascot)
│   └── Bong bóng chat Zalo
│
├── /admin                     Quản trị (cần đăng nhập, không index)
│   ├── /admin/login           Đăng nhập
│   ├── /admin                 Đơn hàng
│   ├── /admin/menu            Menu (sửa món, giá, ảnh, ẩn/hiện)
│   ├── /admin/content         Nội dung các phần trang
│   └── /admin/loyalty         Tích điểm (cộng điểm theo SĐT, đổi ly tặng)
│
├── /api                       API nội bộ (không index)
│   ├── POST /api/orders           Tạo đơn hàng
│   └── POST /api/loyalty/lookup   Tra cứu điểm theo SĐT
│
├── /sitemap.xml               Chỉ chứa trang chủ (weekly, priority 1)
├── /robots.txt                Cho phép "/", chặn "/admin" và "/api"
└── /icon.svg                  Favicon
```

## 2. Điều hướng header

| Thứ tự | Nhãn | Đích |
|---|---|---|
| 1 | Trang chủ | `#banner` |
| 2 | Menu | `#menu` |
| 3 | Câu chuyện | `#cau-chuyen` |
| 4 | Không gian | `#ngoi-chut` |
| 5 | Liên hệ | `#lien-he` |
| — | GAME (nút) | mở mini game Chút Bay |
| — | Giỏ hàng (nút) | mở drawer giỏ hàng |

Các phần **không có trong menu header** nhưng có anchor: `#tvc-khai-truong`, `#dong-*`, `#met-chut`, `#signature`, `#khach-noi`, `#tvc`, `#chut-vui`, `#tich-diem`, `#dat-che`.

## 3. Ghi chú SEO

- Chỉ có **1 URL công khai** (`/`); mọi nội dung nằm trên trang chủ, chia theo anchor.
- `sitemap.xml` chỉ liệt kê `/` — đúng với mô hình one-page (anchor `#…` không được đưa vào sitemap).
- `/admin` có `robots: noindex` và bị chặn trong `robots.txt`.
