// Nội dung mặc định của các phần trang (fallback). Admin có thể ghi đè qua bảng site_content (key → json).

export const SITE = {
  name: "Chè Chút",
  slogan: "Làm một Chút, mát lòng nhau!",
  handle: "@chechuthue",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://chechuthue.vercel.app",
  address: "75 Võ Nguyên Giáp, An Cựu, Thừa Thiên Huế",
  hours: "8:00 – 22:00",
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
    intro: "Chè Huế chính gốc, kể lại theo kiểu tụi mình. Kéo vòng chén để chọn, ưng chén nào thì ghé Chút nhé!",
  },
  signature: {
    title: "TINH TUYỂN VỊ HUẾ",
    subtitle: "Vị ngọt trong nét xưa",
    body: "Năm chén làm nên tên tuổi nhà Chút.\nAi mới ghé lần đầu, mình gợi ý bắt đầu từ đây.",
  },
  story: {
    title: "CHUYỆN NHÀ CHÚT",
    chapters: [
      {
        heading: "Ra đời bên dòng Hương",
        body: "Tháng 10/2026, giữa An Cựu, quầy chè nhỏ nhà Chút mở cửa. Mục tiêu đơn giản thôi: giữ vị chè Huế xưa, nhưng ăn theo kiểu của tụi mình bây giờ.",
      },
      {
        heading: "Vì sao là “Chút”?",
        body: "Nghĩa đen là “một chút” — chè trong chén nhỏ, vừa vặn, thanh tao như cách người Huế thưởng thức. Đọc lướt thì nghe như “Chờ chút!”, câu cửa miệng mỗi khi món ngon sắp dọn ra.",
      },
      {
        heading: "Cả nhà đều là Chút",
        body: "Chút Huế, Chút Bùi, Chút Mát, Chút Thanh, Mẹt Chút, Ngồi Chút — chữ “Chút” dẫn đường cho mọi thứ trong quán.",
      },
      {
        heading: "Hai người nấu chè",
        body: "Đoàn Phước Trường Hải và Trần Văn Mận — hai đứa mê chè Huế, quyết định đem vị nhà mình kể lại cho thế hệ mình nghe.",
      },
    ],
  },
  menu: {
    title: "MENU CHÚT NÈ!",
    body: "Mọi chén đều 17.000đ size M, 23.000đ size L.\nMỗi dòng còn có một set 89.000đ để ăn thử cả dòng.",
  },
  met: {
    title: "MẸT CHÚT",
    body: "Không biết chọn gì thì chọn hết! Mẹt Chút gom 14 món chè Huế vào một chiếc mẹt tre, mỗi chén một Chút: bùi có, mát có, thanh có, ngọt đậm cũng có. Đủ cho 3–4 người cùng nếm, cùng chấm điểm, cùng cãi nhau xem chén nào ngon nhất — rồi ngồi tám chuyện tới khuya.",
  },
  ngoiChut: {
    title: "NGỒI CHÚT",
    body: "Ghé quán, chọn một góc, gọi một mẹt. Ngồi Chút là ngồi tới khi hết chuyện để kể — mà chuyện thì chưa bao giờ hết.",
  },
  loyalty: {
    title: "Mua 5 chén tặng 1 chén",
    body: "Mỗi chén bạn mua, nhân viên cộng một dấu theo số điện thoại. Đủ 5 dấu, chén thứ 6 nhà Chút mời.",
  },
  cta: {
    title: "Thèm rồi\nđúng không?",
    body: "Đặt chè online, nhà Chút giao tận nơi — hoặc ghé quán ngồi Chút cho vui.",
  },
};

export type SiteContent = typeof DEFAULT_CONTENT;
