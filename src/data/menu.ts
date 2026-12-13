// Dữ liệu menu dự phòng (fallback) khi chưa nối Supabase. Nguồn: Menu.png + CLAUDE.md.
// Ảnh: chỉ dùng ảnh chụp trong `45 degree/` (bowls) và `topshot/`. Món chưa có ảnh → image = null.
// 6 món bổ sung (Đậu Ngự, Đậu Đen, Khoai Môn, Nhãn Nhục, Bưởi, Hạt Kê) mới có ảnh 45°, chưa có ảnh topshot.

export type LineId = "hue" | "bui" | "mat" | "thanh";

export type Line = {
  id: LineId;
  name: string;
  personality: string;
  metName: string;
  metPrice: number;
  metImage: string;
  sort: number;
};

export type Product = {
  id: string;
  name: string;
  line: LineId;
  description: string;
  priceM: number;
  priceL: number;
  hot: boolean;
  cold: boolean;
  signature: boolean;
  /** ảnh góc 45° (đã tách nền) */
  image: string | null;
  /** ảnh chụp từ trên xuống */
  topshot: string | null;
  visible: boolean;
  sort: number;
};

export const PRICE_M = 17000;
export const PRICE_L = 23000;
export const MET_SMALL_PRICE = 89000;

export const LINES: Line[] = [
  { id: "hue", name: "Chút Huế", personality: "Đậm đà hồn Huế — chút xưa mà chẳng cũ chút nào.", metName: "Set Chút Huế", metPrice: MET_SMALL_PRICE, metImage: "/images/posters/set-hue.webp", sort: 1 },
  { id: "bui", name: "Chút Bùi", personality: "Bùi một chút, vui cả chiều!", metName: "Set Chút Bùi", metPrice: MET_SMALL_PRICE, metImage: "/images/posters/set-bui.webp", sort: 2 },
  { id: "mat", name: "Chút Mát", personality: "Giải nhiệt kiểu Huế, mát tới tận tim.", metName: "Set Chút Mát", metPrice: MET_SMALL_PRICE, metImage: "/images/posters/set-mat.webp", sort: 3 },
  { id: "thanh", name: "Chút Thanh", personality: "Thanh tao nhẹ vị, ăn hoài không thấy ngán.", metName: "Set Chút Thanh", metPrice: MET_SMALL_PRICE, metImage: "/images/posters/set-thanh.webp", sort: 4 },
];

const img = (slug: string) => `/images/bowls/${slug}.webp`;
const top = (slug: string) => `/images/topshot/${slug}.webp`;

type Seed = [id: string, name: string, line: LineId, hot: boolean, cold: boolean, signature: boolean, desc: string, photo?: string, topPhoto?: string | null];

const SEED: Seed[] = [
  ["dau-van", "Chè Đậu Ván", "hue", true, true, false, "Đậu ván bùi bùi, ngọt vừa Chút — món ruột của người Huế.", "dau-van"],
  ["dau-ngu", "Chè Đậu Ngự", "hue", true, true, true, "Đậu ngự từng tiến vua, giờ tới lượt bạn thưởng thức.", "dau-ngu", null],
  ["bot-loc-heo-quay", "Chè Bột Lọc Heo Quay", "hue", true, true, true, "Ngọt mà mặn, dai mà giòn — combo khó đỡ chỉ Huế mới có.", "bot-loc-heo-quay"],
  ["hat-ke", "Chè Hạt Kê", "hue", true, false, false, "Hạt kê vàng óng, ấm bụng mấy hôm mưa Huế.", "hat-ke", null],
  ["bot-loc-dau-xanh", "Chè Bột Lọc Dừa", "hue", true, true, false, "Viên bột lọc trong veo, thơm dịu vị dừa.", "bot-loc-dau-xanh"],

  ["dau-do", "Chè Đậu Đỏ", "bui", true, true, false, "Đậu đỏ hầm mềm, ăn một Chút là auto may mắn.", "dau-do"],
  ["dau-den", "Chè Đậu Đen", "bui", true, true, false, "Đậu đen bùi béo, thanh mát cả ngày dài.", "dau-den", null],
  ["dau-xanh", "Chè Đậu Xanh", "bui", true, true, false, "Đậu xanh nguyên hạt, mộc mạc mà cuốn.", "dau-xanh"],
  ["khoai-tia", "Chè Khoai Tía", "bui", true, false, true, "Tím lịm tìm sim, dẻo thơm khó cưỡng.", "khoai-tia"],
  ["khoai-mon", "Chè Khoai Môn", "bui", true, true, false, "Khoai môn bùi bùi, béo nhẹ vừa Chút.", "khoai-mon", null],

  ["bap-con-hen", "Chè Bắp Cồn Hến", "mat", true, false, false, "Bắp Cồn Hến chính gốc, ngọt thanh như lời chào của Huế.", "bap-con-hen"],
  ["nhan-nhuc", "Chè Nhãn Nhục", "mat", false, true, false, "Nhãn nhục ngọt lịm, mát lòng mát dạ.", "nhan-nhuc", null],
  ["hat-sen-long-nhan", "Chè Hạt Sen Long Nhãn", "mat", false, true, true, "Hạt sen ôm nhãn — cặp đôi hoàng gia của chè Huế.", "hat-sen-long-nhan"],
  ["dau-xanh-danh", "Chè Đậu Xanh Đánh", "mat", true, false, false, "Đậu xanh đánh mịn như mây, ăn là ấm cả lòng.", "dau-xanh-danh"],
  ["hat-sen", "Chè Hạt Sen", "mat", true, true, true, "Hạt sen bở tơi, thanh tao đúng chất cố đô.", "hat-sen"],

  ["trai-cay", "Chè Trái Cây Dầm Đường", "thanh", false, true, false, "Trái cây dầm đường, chua ngọt tươi rói.", "trai-cay"],
  ["thach-xuong-xao", "Thạch Sương Sáo", "thanh", false, true, false, "Sương sáo mát rượi, giải nhiệt cấp tốc.", "suong-sao"],
  ["buoi", "Chè Bưởi", "thanh", false, true, false, "Chè bưởi giòn sần sật, thơm nhẹ mùi bưởi.", "buoi", null],
  ["hoa-cau", "Chè Hoa Cau", "thanh", true, true, false, "Tên đã xinh, vị còn xinh hơn một Chút.", "hoa-cau"],
  ["chuoi", "Chè Chuối", "thanh", true, true, false, "Chuối chín ngọt mềm, hiền khô mà dễ thương.", "chuoi"],
];

export const PRODUCTS: Product[] = SEED.map(([id, name, line, hot, cold, signature, description, photo, topPhoto], i) => ({
  id,
  name,
  line,
  description,
  priceM: PRICE_M,
  priceL: PRICE_L,
  hot,
  cold,
  signature,
  image: photo ? img(photo) : null,
  topshot: topPhoto === null ? null : photo ? top(topPhoto ?? photo) : null,
  visible: true,
  sort: i + 1,
}));

/** Mô tả dài cho 5 món Signature (phần "Tinh tuyển vị Huế"), khoảng 3–4 dòng trên desktop.
 *  Menu vẫn dùng câu ngắn trong SEED. Món không có ở đây thì Signature lấy câu ngắn. */
export const SIGNATURE_STORY: Record<string, string> = {
  "dau-ngu":
    "Đậu ngự xưa từng là món tiến vua, nay nhà Chút hầm mềm để tới lượt bạn thưởng thức. Hạt đậu bùi bùi, nước chè ngọt vừa Chút, ăn chậm mới thấy hết cái thanh tao của Huế.",
  "bot-loc-heo-quay":
    "Viên bột lọc dai dai ôm miếng heo quay, thả trong nước chè ngọt thanh. Ngọt mà mặn, dai mà giòn — combo khó đỡ chỉ Huế mới có. Thử một chén là hiểu vì sao người Huế thương món này.",
  "khoai-tia":
    "Tím lịm tìm sim, dẻo thơm khó cưỡng. Khoai tía nấu sánh mịn, múc một muỗng là thấy vị bùi béo lan khắp miệng. Hợp nhất mấy hôm Huế mưa dầm: ôm chén chè nóng, ngồi Chút là quên luôn trời lạnh.",
  "hat-sen-long-nhan":
    "Hạt sen ôm nhãn — cặp đôi hoàng gia của chè Huế. Từng hạt sen bở tơi nằm gọn trong cùi nhãn ngọt lịm, ăn lạnh mát tới tận tim. Nhìn thì sang chảnh vậy chứ ăn vô hiền khô, ai cũng mê ngay từ muỗng đầu.",
  "hat-sen":
    "Hạt sen bở tơi, thanh tao đúng chất cố đô. Nhà Chút nấu sen vừa tới, giữ trọn vị bùi nhẹ và mùi thơm dịu của sen. Ăn nóng thì ấm lòng, ăn lạnh thì mát dạ — chọn kiểu nào cũng đúng một Chút Huế.",
};

/** Mẹt Chút (mẹt lớn) — 14 món đoán từ mâm.png, sửa được trong admin */
export const MET_CHUT = {
  id: "met-chut",
  name: "Mẹt Chút",
  price: 189000,
  originalPrice: 200000,
  serves: "đủ 3–4 người",
  image: "/images/met/mam.webp",
  items: [
    { name: "Chè Khoai Tía", photo: "khoai-tia" },
    { name: "Chè Hạt Sen", photo: "hat-sen" },
    { name: "Chè Đậu Xanh", photo: "dau-xanh" },
    { name: "Chè Hạt Sen Long Nhãn", photo: "hat-sen-long-nhan" },
    { name: "Chè Trái Cây", photo: "trai-cay" },
    { name: "Chè Đậu Xanh Đánh", photo: "dau-xanh-danh" },
    { name: "Chè Bắp Cồn Hến", photo: "bap-con-hen" },
    { name: "Chè Bột Lọc Dừa", photo: "bot-loc-dau-xanh" },
    { name: "Chè Hoa Cau", photo: "hoa-cau" },
    { name: "Chè Chuối", photo: "chuoi" },
    { name: "Chè Đậu Đỏ", photo: "dau-do" },
    { name: "Chè Bột Lọc Heo Quay", photo: "bot-loc-heo-quay" },
    { name: "Thạch Sương Sáo", photo: "suong-sao" },
    { name: "Chè Đậu Ván", photo: "dau-van" },
  ].map((x) => ({ name: x.name, topshot: top(x.photo), image: img(x.photo) })),
};

export type MenuData = { lines: Line[]; products: Product[]; met: typeof MET_CHUT };
export const FALLBACK_MENU: MenuData = { lines: LINES, products: PRODUCTS, met: MET_CHUT };

/** Thứ tự chén trong vòng Hero: xen kẽ chén màu đậm – chén trắng – chén vàng để tương phản */
export const HERO_ORDER = [
  "dau-do", "bot-loc-dau-xanh", "bap-con-hen", "khoai-tia", "chuoi", "hoa-cau", "thach-xuong-xao",
  "hat-sen-long-nhan", "hat-sen", "dau-den", "khoai-mon", "buoi", "dau-ngu", "dau-van",
  "dau-xanh-danh", "nhan-nhuc", "trai-cay", "dau-xanh", "bot-loc-heo-quay",
];
