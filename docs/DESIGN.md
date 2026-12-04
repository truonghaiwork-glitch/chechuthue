---
name: Chè Chút
description: Chè Huế xưa kể lại theo kiểu Gen Z — một trang kể chuyện có Bé Chút dẫn đường.
colors:
  chut-red: "#cb4b33"
  chut-red-2: "#cc532b"
  chut-red-deep: "#a8391f"
  chut-blue: "#126899"
  chut-blue-deep: "#0e5777"
  chut-navy: "#274460"
  chut-navy-ink: "#1b3046"
  chut-cream: "#fffef3"
  chut-cream-2: "#fdfcf0"
  chut-paper: "#f6f1dc"
  chut-yellow: "#fcd470"
  chut-pink: "#f2d2cc"
  chut-mist: "#93a1af"
  chut-mist-ink: "#5d6b79"
  chut-moss: "#a39b55"
  chut-moss-deep: "#5b5726"
  chut-moss-ink: "#3f3c18"
typography:
  display:
    fontFamily: "SVN-Gilroy, system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 5.6vw, 4.6rem)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "SVN-Gilroy, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 3.8vw, 3.4rem)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  voice:
    fontFamily: "Shantell Sans, SVN-Gilroy, system-ui, sans-serif"
    fontSize: "clamp(1.1rem, 2.6vw, 2.1rem)"
    fontWeight: 800
    lineHeight: 1.15
  title:
    fontFamily: "SVN-Gilroy, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "SVN-Gilroy, Alegreya Sans, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Alegreya Sans, SVN-Gilroy, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: "12px"
  md: "18px"
  lg: "24px"
  pill: "999px"
spacing:
  gutter-mobile: "16px"
  gutter-desktop: "32px"
  section-mobile: "80px"
  section-desktop: "112px"
  container: "1320px"
  header: "72px"
components:
  button-primary:
    backgroundColor: "{colors.chut-red}"
    textColor: "{colors.chut-cream}"
    rounded: "{rounded.pill}"
    padding: "0 1.4rem"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.chut-red-deep}"
    textColor: "{colors.chut-cream}"
  button-ghost:
    textColor: "{colors.chut-navy}"
    rounded: "{rounded.pill}"
    padding: "0 1.4rem"
    height: "48px"
  button-cream:
    backgroundColor: "{colors.chut-cream}"
    textColor: "{colors.chut-navy-ink}"
    rounded: "{rounded.pill}"
    height: "48px"
  button-cream-hover:
    backgroundColor: "{colors.chut-yellow}"
  cart-button:
    backgroundColor: "{colors.chut-blue}"
    textColor: "{colors.chut-cream}"
    rounded: "{rounded.pill}"
    height: "44px"
  chip-filter:
    backgroundColor: "{colors.chut-paper}"
    textColor: "{colors.chut-navy}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  chip-filter-active:
    backgroundColor: "{colors.chut-navy}"
    textColor: "{colors.chut-cream}"
  segment-option-active:
    backgroundColor: "{colors.chut-cream}"
    textColor: "{colors.chut-red-deep}"
    rounded: "{rounded.pill}"
    height: "44px"
  input:
    backgroundColor: "{colors.chut-cream}"
    textColor: "{colors.chut-navy}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "48px"
  badge-signature:
    backgroundColor: "{colors.chut-yellow}"
    textColor: "{colors.chut-navy-ink}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
  story-box:
    textColor: "{colors.chut-cream}"
    rounded: "{rounded.lg}"
    padding: "32px"
  speech-bubble:
    backgroundColor: "{colors.chut-navy}"
    textColor: "{colors.chut-cream}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
---

# Design System: Chè Chút

<!-- Ghi từ code đang chạy trong web/ ngày 2026-12-04. North Star và triết lý đổ bóng do agent đề xuất
     (câu hỏi xác nhận chưa được trả lời) — chủ quán sửa được bất cứ lúc nào. -->

## Overview

**Creative North Star: "Gánh chè Gen Z"**

Một gánh chè Huế đi dạo trên màn hình: món là chè xưa, cách mời là của người trẻ. Nền kem như giấy gói, chữ tiêu đề Gilroy đậm và chặt như biển hiệu, màu đỏ gạch của thương hiệu chỉ dùng cho những gì cần bấm hoặc cần nhớ. Bé Chút là người bán hàng: xuất hiện ở mọi phần, đổi dáng theo nội dung, phản ứng khi khách thêm món. Ảnh ly chè thật là món chính của trang, không bị biến thành hình minh hoạ.

Trang có hai nhịp xen kẽ: phần **nền sáng** (kem, giấy, hồng) để xem món và đặt, và phần **nền đậm** (xanh rêu ở Signature, navy ở Câu chuyện và Đặt Chè, đỏ ở Ngồi Chút) để kể chuyện và tạo khoảnh khắc. Chuyển động là một phần của nhân vật: lò xo nảy cho nút và giỏ hàng, mềm và dứt khoát cho mọi thứ khác, và luôn có phương án tĩnh cho người tắt chuyển động.

**Key Characteristics:**
- Nền kem ấm, chữ navy, đỏ gạch làm điểm nhấn hành động.
- Tiêu đề in hoa Gilroy Bold, giãn chữ âm, dòng sát; giọng Bé Chút dùng Shantell Sans.
- Ảnh ly chè thật, tách nền, có bóng đổ như đồ vật đặt lên giấy.
- Hình khối tròn: nút, chip, ô nhập đều bo tròn hẳn; hộp nội dung bo 24px và chỉ có viền, không nền.
- Hoạ tiết sóng nhận diện ở độ mờ rất thấp làm nền phụ.
- Chuyển động có nhân vật: spring cho phản hồi, ease-out mềm cho chuyển cảnh.

## Colors

Bảng màu lấy thẳng từ file nhận diện: một đỏ gạch chủ đạo, xanh dương và navy giữ chữ và điểm nhấn, kem làm nền; xanh rêu lấy mẫu từ poster chính dành riêng cho phần Signature.

### Primary
- **Đỏ Gạch Chè Chút** (chut-red): logo, nút đặt món, giá, tiêu đề lớn trên nền sáng, nền phần Ngồi Chút. Biến thể **Đỏ Gạch Sẫm** (chut-red-deep) dùng cho chữ nhỏ trên nền kem và trạng thái hover của nút đỏ, vì đỏ gốc không đạt AA ở cỡ chữ nhỏ.

### Secondary
- **Xanh Nón Lá** (chut-blue): dấu nón trên logo, nút giỏ hàng, focus ring trên nền sáng, viền ô nhập khi focus. **Xanh Nón Lá Sẫm** (chut-blue-deep) cho hover.
- **Navy Sông Hương** (chut-navy): màu chữ chính, nền phần Câu chuyện và Đặt Chè, bong bóng thoại của Bé Chút, chip đang chọn. **Navy Mực** (chut-navy-ink) cho nền video và chữ trên nền vàng.

### Tertiary
- **Vàng Hạt Sen** (chut-yellow): nhãn Best-seller, tiêu đề trên nền tối, thanh tiến trình video, viền hộp chương truyện, focus ring trên nền tối, màu bôi đen chữ.
- **Hồng Cánh Sen** (chut-pink): nền phụ, hover của link điều hướng, ô minh hoạ món chưa có ảnh, quả cầu trôi ở Hero.
- **Xanh Rêu Poster** (chut-moss, chut-moss-deep, chut-moss-ink): chỉ cho phần Signature, khớp với Poster chính.

### Neutral
- **Kem Giấy Gói** (chut-cream): nền chính toàn trang, chữ trên nền đậm.
- **Kem Giấy Dó** (chut-paper): mặt phân lớp — nền phần xen kẽ, rãnh của nhóm nút M/L, chip chưa chọn.
- **Sương Mù** (chut-mist): đường kẻ, vạch chia danh sách. **Sương Mù Đậm** (chut-mist-ink): chữ phụ đạt AA trên nền kem.

### Named Rules
**The Red Means Act Rule.** Đỏ gạch dành cho thứ khách bấm (đặt món, thêm vào giỏ, giá) và tên thương hiệu. Không dùng đỏ cho chữ đọc dài hay nền trang trí lặt vặt.

**The No-Violet Rule.** Không có tím, oải hương hay gradient tím ở bất kỳ đâu; mọi màu mới phải lấy từ bảng token này.

## Typography

**Display Font:** SVN-Gilroy (với system-ui)
**Body Font:** SVN-Gilroy (với Alegreya Sans)
**Voice Font:** Shantell Sans — giọng của Bé Chút
**Label Font:** Alegreya Sans

**Character:** Gilroy Bold chặt, in hoa cho tiêu đề — như biển hiệu quán, chắc và trẻ. Shantell Sans viết tay, nghiêng nghịch, chỉ xuất hiện khi Bé Chút "nói". Alegreya Sans mềm, hơi cổ, cho nhãn nhỏ kiểu thực đơn giấy.

### Hierarchy
- **Display** (700, clamp(2.4rem, 5.6vw, 4.6rem), 0.95): tên từng phần — "XEM CHÚT", "MENU CHÚT NÈ!", "MẸT CHÚT". In hoa, giãn chữ -0.02em.
- **Headline** (700, clamp(2.1rem, 3.8vw, 3.4rem), 0.95): tiêu đề phần hẹp hơn, khi nằm cạnh video hoặc ảnh.
- **Voice** (Shantell 600–800, clamp(1.1rem, 2.6vw, 2.1rem)): tiêu đề chương truyện, bong bóng thoại, bảng tên "Bé Chút", nút "Ghé Chút Nhé!".
- **Title** (Gilroy 700, ~1.25rem): tên món, tên Set Chút, giá.
- **Body** (Gilroy 400, 17px desktop 18px, 1.625): mô tả, đoạn kể; tối đa khoảng 44–60ch. Chỉ căn đều hai bên trên cột rộng từ 768px trở lên.
- **Label** (Alegreya Sans 400, 16–17px): nhãn form, chú thích nhỏ dưới tiêu đề, phụ đề phần.

### Named Rules
**The Shantell Is Bé Chút Rule.** Shantell Sans chỉ dùng cho lời và tên của Bé Chút; giao diện, giá và nút dùng Gilroy.

**The No Orphan Rule.** Không để dòng cuối còn một chữ: nối các chữ cuối bằng khoảng trắng không ngắt và giữ cụm "Chờ Chút!" trên một dòng.

## Layout

Một trang dọc, mỗi phần một ý, khoảng trắng rộng. Khung nội dung tối đa 1320px, lề 16px trên mobile và 32px từ 768px. Phần thường có đệm dọc 80px (mobile) và 112px (desktop). Header cố định cao 72px; mọi điểm neo cuộn chừa đúng chiều cao này.

Bố cục desktop là lưới hai cột bất đối xứng (ví dụ 5/7 hoặc 1.1/1.4) giữa chữ và ảnh/video; dưới 768px gộp thành một cột, chữ trước, hình sau. Phần Câu chuyện ghim một màn hình (100svh) và trên mobile chia màn hình thành phần chữ ở trên, Bé Chút lấp phần còn lại. Kiểm tra ở 375px và 1440px, không có cuộn ngang.

**The One Screen Rule.** Phần có ghim cuộn phải vừa đúng một màn hình ở mọi kích thước; không có nội dung nằm ngoài khung khi đang ghim.

## Elevation & Depth

Phẳng kèm bóng "nhãn dán": nền và hộp nội dung phẳng, phân lớp bằng màu (kem → giấy dó → nền đậm), không đổ bóng. Bóng chỉ dành cho những vật "đặt lên" trang: Bé Chút, ly chè, poster, nút chính, nút nổi và khung video. Bóng luôn ngả màu navy (hoặc đen trên nền tối), lệch xuống dưới và co âm, không bao giờ toả đều.

### Shadow Vocabulary
- **Bóng Bé Chút** (`filter: drop-shadow(0 18px 22px rgb(27 48 70 / .28)) drop-shadow(0 4px 6px rgb(27 48 70 / .18))`): mọi ảnh mascot; trên nền tối đổi sang đen 0.42/0.25.
- **Bóng nút đỏ** (`box-shadow: 0 6px 18px -8px rgb(168 57 31 / .65)`): nút đặt món chính.
- **Bóng khung video** (`box-shadow: 0 30px 60px -30px rgb(39 68 96 / .6)`): khung video, poster lớn.
- **Bóng nút nổi** (`box-shadow: 0 14px 30px -12px rgb(27 48 70 / .75)`): nút chat Zalo, nút loa trên video.
- **Bóng chọn** (`box-shadow: 0 2px 6px -2px rgb(39 68 96 / .35)`): lựa chọn đang bật trong nhóm M/L, Lạnh/Nóng.

### Named Rules
**The Sticker Rule.** Chỉ vật thể có bóng; hộp chữ và thẻ thông tin dùng viền 2px, không đổ bóng.

## Shapes

Ngôn ngữ hình khối tròn và mềm như chén chè. Mọi thứ bấm được bo tròn hẳn (999px): nút, chip, ô nhập, nút loa, nhãn. Hộp nội dung bo 24px với viền 2px màu nhấn (vàng trên navy, kem trên đỏ, đỏ quanh Set Chút) và không có nền. Khung video bo 18px (mobile) đến 22px (desktop); bong bóng thoại bo 16–18px với một góc nhọn 4px chỉ về phía người nói. Ảnh mascot và ly chè đã tách nền, không đóng khung; chân Bé Chút mờ dần thay vì cắt ngang ở mép phần.

## Components

### Buttons
Chắc tay và có phản hồi: co lại khi nhấn, nhấc lên khi rê chuột.
- **Shape:** bo tròn hẳn (999px), cao tối thiểu 48px, đệm ngang 1.4rem, chữ Gilroy 700.
- **Primary:** nền Đỏ Gạch, chữ kem, bóng nút đỏ; hover chuyển Đỏ Gạch Sẫm và nhấc 2px.
- **Ghost:** không nền, viền trong 2px theo màu chữ; hover phủ navy 7%.
- **Cream:** trên nền đậm — nền kem, chữ Navy Mực; hover chuyển Vàng Hạt Sen.
- **Press:** `scale(0.96)` với spring cubic-bezier(.34, 1.56, .64, 1), 350ms.
- **Giỏ hàng:** viên thuốc Xanh Nón Lá, số lượng trong ô kem; số nảy khi thêm món.

### Chips
- **Lọc dòng chè:** viên thuốc cao 44px, nền giấy dó, chữ navy 15px; đang chọn thì nền navy chữ kem; nhấn co 0.95.
- **Nhóm lựa chọn (M/L, Lạnh/Nóng):** rãnh giấy dó bo tròn có đệm 4px; lựa chọn đang bật là viên kem, chữ Đỏ Gạch Sẫm, bóng chọn. Cao 44px trên mobile, 36px từ 768px.
- **Nhãn Best-seller:** nền Vàng Hạt Sen, chữ Navy Mực, Alegreya 13px, có ngôi sao.

### Cards / Containers
- **Corner Style:** 24px.
- **Background:** không nền; dựa vào nền của phần chứa.
- **Shadow Strategy:** không bóng (xem The Sticker Rule).
- **Border:** 2px — vàng 70% trên navy (chương truyện), kem trên đỏ (Ngồi Chút), đỏ quanh Set Chút.
- **Internal Padding:** 20px mobile, 32px desktop.

### Inputs / Fields
- **Style:** viên thuốc cao 48px, nền kem, viền 2px navy 25%, chữ 17px, con trỏ nhập màu đỏ, placeholder Sương Mù Đậm.
- **Focus:** viền chuyển Xanh Nón Lá cộng focus ring 3px xanh, lệch 3px.
- **Error:** `aria-invalid`, câu báo lỗi 14px Đỏ Gạch Sẫm ngay dưới ô.

### Navigation
Header cố định cao 72px: logo dương bản bên trái, link điều hướng Gilroy 500 15px dạng viên thuốc (hover nền hồng, chữ đỏ sẫm), nút loa, nút giỏ hàng. Trên nền trang khi cuộn qua Hero, header có nền kem. Dưới 1024px link gom vào nút menu; menu mở bằng cách giãn hàng lưới và các link không nhận Tab khi đóng.

### Bé Chút (signature)
Nhân vật xuyên trang: ở Hero xoè tay giữa vòng ly 3D; ở Câu chuyện nhảy 30 khung theo cuộn; ở góc dưới trái đổi dáng theo phần đang xem và nói một câu trong bong bóng navy. Khi thêm món, Bé Chút ngạc nhiên và nói tên món. Trên mobile chỉ ló ra lúc đang nói để không che nội dung.

### Vòng ly chè (signature)
Ly chè chụp 45° xoay trên quỹ đạo elip nghiêng 25° quanh Bé Chút: ly phía trước to và nét, phía sau nhỏ và mờ; spring giảm chấn tới hạn, kéo/vuốt được, tự quay 5 giây khi chưa có tương tác; dock dưới hiện tên ly và nút "Thêm vào giỏ".

### Video
Khung 16:9 bo góc, nền Navy Mực, poster che trước khi phát và khi dừng. Tự phát (tắt tiếng) khi hiện ≥45% trên màn hình. Nút loa và nút mở YouTube là icon tròn nền navy 70%; thanh tiến trình vàng 3px ở đáy.

## Do's and Don'ts

### Do:
- **Do** lấy mọi màu từ token ở trên; chữ nhỏ trên nền kem dùng Đỏ Gạch Sẫm hoặc Sương Mù Đậm để đạt AA.
- **Do** giữ khu vực chạm tối thiểu 44px trên mobile, kể cả chip và nhóm lựa chọn.
- **Do** dùng spring cubic-bezier(.34, 1.56, .64, 1) cho nút, giỏ hàng, bong bóng; dùng cubic-bezier(.16, 1, .3, 1) cho chuyển cảnh và chữ hiện ra.
- **Do** chỉ animate transform và opacity (filter có kiểm soát), và cho mọi chuyển động một phương án tĩnh khi `prefers-reduced-motion`.
- **Do** dùng ảnh ly chè thật và ảnh Bé Chút đúng theo tên file cảm xúc.
- **Do** viết giá kiểu Việt: 17.000đ, 89.000đ.

### Don't:
- **Don't** dùng tím, oải hương hay gradient tím.
- **Don't** đổ bóng cho hộp chữ hay thẻ thông tin; bóng chỉ dành cho vật thể (The Sticker Rule).
- **Don't** dùng Shantell Sans cho giá, nút hay nhãn giao diện.
- **Don't** dùng emoji làm icon, hay card đổ bóng giống hệt nhau xếp hàng kiểu template.
- **Don't** căn đều hai bên trên cột hẹp hoặc dưới 768px.
- **Don't** để nút nổi, mascot hay bong bóng che nút đặt món trên mobile.
- **Don't** bịa đánh giá, lời khen hay số liệu; lời chứng thực duy nhất là video phỏng vấn thật.
