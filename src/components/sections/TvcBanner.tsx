// TVC Chè Chút (50s) — "trang thứ 2", ngay sau banner. Không tiêu đề: video chiếm trọn khung 16:9,
// thu nhỏ còn ~88% bề ngang và không cao quá 80% màn hình (luôn thấy trọn khung hình, có viền thở quanh). Tự phát (tắt tiếng) khi cuộn tới.
import AutoVideo from "@/components/video/AutoVideo";

export default function TvcBanner() {
  return (
    <section id="tvc-khai-truong" aria-label="TVC Chè Chút" className="relative z-0 overflow-x-clip bg-brown-deep px-[6vw] py-8 md:py-12">
      <AutoVideo
        className="mx-auto w-full max-w-[calc(80svh*16/9)] ring-cream/10"
        clip={{ id: "tvc-khai-truong", youtubeId: "MR_HiJ24TME", poster: "/video/tvc-khai-truong-poster.jpg", title: "TVC Chè Chút – Làm một Chút, mát lòng nhau!", duration: "0:50" }}
      />
    </section>
  );
}
