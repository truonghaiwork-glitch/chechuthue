// Phần video phỏng vấn khách hàng (Anh Phạm Ân) — sau Ngồi Chút. Video tự phát (tắt tiếng) khi cuộn tới.
import AutoVideo from "@/components/video/AutoVideo";

export default function KhachNoiChut() {
  return (
    <section id="khach-noi" aria-labelledby="khach-title" className="relative overflow-hidden bg-paper py-20 md:py-28">
      <div className="mx-auto grid max-w-[1320px] items-center gap-10 px-4 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          <h2 id="khach-title" className="title-gilroy whitespace-nowrap text-[clamp(2.1rem,3.8vw,3.4rem)] text-red">
            KHÁCH NÓI CHÚT
          </h2>
          <p className="mt-4 max-w-[40ch] text-[17px] leading-relaxed text-navy md:text-lg">
            Anh Phạm Ân ghé quán, nếm thử rồi kể lại cảm nhận sau khi ăn{"\u00A0"}một{"\u00A0"}Chút.
          </p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-red px-4 py-2 font-sans text-[15px] font-bold text-red-deep">
            Khách hàng · Anh Phạm Ân
          </p>
        </div>
        <AutoVideo
          clip={{ id: "phong-van", src: "/video/phong-van-pham-an.mp4", poster: "/video/phong-van-pham-an-poster.jpg", title: "Phỏng vấn khách hàng Anh Phạm Ân", duration: "0:35" }}
        />
      </div>
    </section>
  );
}
