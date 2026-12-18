// Nội dung mặc định của các phần trang (fallback). Admin có thể ghi đè qua bảng site_content (key → json).

export const SITE = {
  name: "Chè Chút",
  slogan: "Làm một Chút, mát lòng nhau!",
  handle: "@chechuthue",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://chechuthue.vercel.app",
  address: "75 Võ Nguyên Giáp, An Cựu, Thừa Thiên Huế",
  hours: "8:00 – 20:00",
  hotline: "086 550 7760",
  hotlineRaw: "0865507760",
  zalo: "https://zalo.me/0865507760",
  facebook: "https://facebook.com/chechuthue",
  instagram: "https://instagram.com/chechuthue",
  // TODO: chủ quán xác nhận — để trống thì nút tương ứng tự ẩn
  grab: process.env.NEXT_PUBLIC_GRAB_URL || "",
  shopeefood: process.env.NEXT_PUBLIC_SHOPEEFOOD_URL || "",
  mapEmbed:
    "https://www.google.com/maps?q=75+V%C3%B5+Nguy%C3%AAn+Gi%C3%A1p,+An+C%E1%BB%B1u,+Hu%E1%BA%BF&output=embed",
  mapLink: "https://maps.google.com/?q=75+V%C3%B5+Nguy%C3%AAn+Gi%C3%A1p,+An+C%E1%BB%B1u,+Hu%E1%BA%BF",
};

export const DEFAULT_CONTENT = {
  hero: {
    title: "CHỜ CHÚTTTT!",
    greeting: "Chào bạn! Mình là Bé Chút.",
    slogan: "Làm một Chút, mát lòng nhau!",
    intro: "Chè Huế chính gốc, kể lại kiểu tụi mình. Kéo vòng chén để chọn món nhé!",
  },
  signature: {
    title: "NGỌT NGÀO VỊ HUẾ",
    subtitle: "Vị ngọt trong nét xưa",
    body: "Năm chén làm nên tên tuổi nhà Chút.\nMới ghé lần đầu? Bắt đầu từ đây.",
  },
  story: {
    title: "CHUYỆN NHÀ CHÚT",
    chapters: [
      {
        heading: "Ra đời giữa lòng Huế",
        body: "Tháng 10/2026, nhà Chút nấu những mẻ chè đầu tiên; tháng 12 chính thức khai trương quán ở An Cựu: giữ vị chè Huế xưa, ăn theo kiểu bây giờ.",
      },
      {
        heading: "Vì sao là “Chút”?",
        body: "“Một chút” — chè chén nhỏ, vừa vặn, thanh tao kiểu Huế. Đọc lướt lại nghe như “Chờ chút!”, câu cửa miệng khi món ngon sắp ra.",
      },
      {
        heading: "Cả nhà đều là Chút",
        body: "Chút Huế, Chút Bùi, Chút Mát, Chút Thanh, Mẹt Chút, Ngồi Chút — mọi thứ trong quán đều là Chút.",
      },
      {
        heading: "Hai người nấu chè",
        body: "Đoàn Phước Trường Hải và Trần Văn Mận — hai đứa mê chè Huế, kể lại vị nhà mình cho thế hệ mình.",
      },
    ],
  },
  menu: {
    title: "MENU CHÚT NÈ!",
    body: "Mọi chén 17.000đ (M) · 23.000đ (L).\nMỗi dòng có set 89.000đ (5 chén cỡ L) để ăn thử cả dòng.",
  },
  met: {
    title: "MẸT CHÚT",
    body: "Không biết chọn gì? Chọn hết! 14 chén chè Huế trên một mẹt tre — bùi, mát, thanh, ngọt đủ cả. Vừa cho 3–4 người cùng nếm, cùng cãi xem chén nào ngon nhất.",
  },
  ngoiChut: {
    title: "NGỒI CHÚT",
    body: "Ghé quán, chọn một góc, gọi một mẹt. Ngồi Chút là ngồi tới khi hết chuyện — mà chuyện thì chưa bao giờ hết.",
  },
  loyalty: {
    title: "Mua 5 chén tặng 1 chén",
    body: "Mỗi chén mua được cộng một dấu theo số điện thoại. Đủ 5 dấu, chén thứ 6 nhà Chút mời.",
  },
  cta: {
    title: "Thèm rồi\nđúng không?",
    body: "Đặt online, nhà Chút giao tận nơi — hoặc ghé quán Ngồi Chút.",
  },
};

export type SiteContent = typeof DEFAULT_CONTENT;
