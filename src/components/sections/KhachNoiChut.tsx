// Phần video phỏng vấn khách hàng (Anh Phạm Ân) — sau Ngồi Chút. Video tự phát (tắt tiếng) khi cuộn tới.
import AutoVideo from "@/components/video/AutoVideo";
import ArchOverlay from "@/components/ui/ArchOverlay";

export default function KhachNoiChut() {
  return (
    <section id="khach-noi" aria-labelledby="khach-title" className="on-dark relative overflow-hidden bg-brown-deep py-20 text-cream md:py-28">
      {/* Ngọ Môn nét vẽ chạy dọc chân khối */}
      <ArchOverlay name="ngo-mon" className="inset-x-0 bottom-0 mx-auto w-[min(100%,1200px)] text-cream opacity-[0.09]" />
      <div className="relative mx-auto grid max-w-[1320px] items-center gap-10 px-4 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        {/* khối rộng bằng tiêu đề (đoạn văn không nới khung). 21/12: bỏ viên "Khách hàng · Anh Phạm Ân" —
            trông như nút mà bấm không được, lại trùng tên đã có trong câu và trong chú thích của video */}
        <div className="grid w-fit">
          <h2 id="khach-title" className="title-gilroy whitespace-nowrap text-[clamp(2.1rem,3.8vw,3.4rem)] text-yellow">
            KHÁCH NÓI CHÚT
          </h2>
          <p className="mt-4 w-0 min-w-full text-pretty text-[17px] leading-relaxed text-cream/90 md:text-lg">
            Anh Phạm Ân ghé quán, nếm thử rồi kể lại cảm nhận sau khi ăn{"\u00A0"}một{"\u00A0"}Chút.
          </p>
        </div>
        <AutoVideo
          clip={{ id: "phong-van", youtubeId: "Xht0QyR0s5s", poster: "/video/phong-van-pham-an-poster.jpg", title: "Phỏng vấn khách hàng Anh Phạm Ân", duration: "0:35" }}
        />
      </div>
    </section>
  );
}
