// TVC Chè Chút (50s) — "trang thứ 2", ngay sau banner. Không tiêu đề: video chiếm trọn khung 16:9,
// rộng hết màn hình nhưng không cao quá màn hình (luôn thấy trọn khung hình). Tự phát (tắt tiếng) khi cuộn tới.
import AutoVideo from "@/components/video/AutoVideo";

export default function TvcBanner() {
  return (
    <section id="tvc-khai-truong" aria-label="TVC Chè Chút" className="relative bg-brown-deep">
      <AutoVideo
        className="mx-auto w-full max-w-[calc(100svh*16/9)] !rounded-none !shadow-none !ring-0"
        clip={{ id: "tvc-khai-truong", youtubeId: "VYcyEdoOuGc", poster: "/video/tvc-khai-truong-poster.jpg", title: "TVC Chè Chút – Làm một Chút, mát lòng nhau!", duration: "0:50" }}
      />
    </section>
  );
}
