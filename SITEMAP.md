# Sitemap — Chè Chút

Tên miền mặc định: `https://chechuthue.vercel.app` (đổi bằng biến `NEXT_PUBLIC_SITE_URL`).

## 1. Sơ đồ tổng

```
chechuthue.vercel.app
│
├── /                          Trang chủ (one-page, công khai, được index)
│   ├── #top          Hero — Bé Chút + vòng ly chè 3D           [menu: "Bé Chút"]
│   ├── #chut-vui     Một Chút Vui — bộ poster 2
│   ├── #signature    Tinh tuyển vị Huế — 5 món Signature
│   ├── #cau-chuyen   Chuyện nhà Chút — câu chuyện, sông Hương  [menu: "Câu chuyện"]
│   ├── #menu         Menu Chút Nè! — lọc theo dòng, nóng/lạnh   [menu: "Menu"]
│   │   ├── #line-hue      Chút Huế   (5 món + Set Chút Huế, 89.000đ)
│   │   ├── #line-bui      Chút Bùi   (5 món + Set Chút Bùi, 89.000đ)
│   │   ├── #line-mat      Chút Mát   (5 món + Set Chút Mát, 89.000đ)
│   │   └── #line-thanh    Chút Thanh (5 món + Set Chút Thanh, 89.000đ)
│   ├── #met-chut     Mẹt Chút — mẹt lớn 14 món, 89.000đ
│   ├── #ngoi-chut    Ngồi Chút — không gian quán              [menu: "Không gian"]
│   ├── #tich-diem    Tích điểm — mua 5 tặng 1, tra cứu SĐT
│   ├── #dat-che      Đặt Chè — call to action
│   └── #lien-he      Footer — địa chỉ, giờ mở cửa, bản đồ       [menu: "Liên hệ"]
│
│   Lớp nổi trên trang chủ (không phải trang riêng):
│   ├── Giỏ hàng (drawer) → form đặt món → mở Zalo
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
| 1 | Bé Chút | `#top` |
| 2 | Câu chuyện | `#cau-chuyen` |
| 3 | Menu | `#menu` |
| 4 | Không gian | `#ngoi-chut` |
| 5 | Liên hệ | `#lien-he` |
| — | Giỏ hàng (nút) | mở drawer giỏ hàng |

Các phần **không có trong menu header** nhưng có anchor: `#chut-vui`, `#signature`, `#met-chut`, `#tich-diem`, `#dat-che`.

## 3. Ghi chú SEO

- Chỉ có **1 URL công khai** (`/`); mọi nội dung nằm trên trang chủ, chia theo anchor.
- `sitemap.xml` chỉ liệt kê `/` — đúng với mô hình one-page (anchor `#…` không được đưa vào sitemap).
- `/admin` có `robots: noindex` và bị chặn trong `robots.txt`.
