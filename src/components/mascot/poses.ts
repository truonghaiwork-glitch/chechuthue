// Ảnh Bé Chút trong "4. Tách nền tạo dáng" — dùng đúng theo tên file gốc.
export const POSES = {
  "an-che": { w: 960, h: 832, alt: "Bé Chút thưởng thức chè, mặt mãn nguyện", file: "Cảm xúc khi ăn chè" },
  "cam-ly-che": { w: 766, h: 960, alt: "Bé Chút cầm chén chè tạo dáng", file: "Nhân vật cầm ly chè tạo dáng" },
  "chi-len-tren": { w: 658, h: 960, alt: "Bé Chút chỉ tay lên trên", file: "Nhân vật chỉ tay lên trên" },
  "chi-len-troi": { w: 424, h: 960, alt: "Bé Chút chỉ một tay lên trời", file: "Nhân vật chỉ 1 tay lên trời" },
  "chi-sang-trai": { w: 665, h: 960, alt: "Bé Chút chỉ tay sang trái", file: "Nhân vật chỉ tay sang trái" },
  "chu-mieng": { w: 705, h: 960, alt: "Bé Chút cầm chén chè, chu miệng", file: "Nhân vật cầm ly chè vào tạo dáng chu miệng, góc trên xuống" },
  "de-thuong": { w: 622, h: 960, alt: "Bé Chút làm dáng dễ thương", file: "Nhân vật dễ thương" },
  "ngac-nhien": { w: 643, h: 960, alt: "Bé Chút ôm má ngạc nhiên", file: "Nhân vật ngạc nhiên" },
  "gong-co": { w: 471, h: 960, alt: "Bé Chút gồng cơ bắp", file: "Nhân vật tạo hình gồng cơ bắp" },
  "cta-dat-che": { w: 960, h: 761, alt: "Bé Chút ôm hai chén chè, rủ bạn đặt chè", file: "Nằm ở gần cuối trang, Call to action Đặt Chè" },
  signature: { w: 407, h: 960, alt: "Bé Chút giơ tay chào — dáng signature", file: "Đây là hành động signature của nhân vật Mascot" },
} as const;
export type Pose = keyof typeof POSES;
export const poseSrc = (p: Pose) => `/images/mascot/${p}.webp`;
