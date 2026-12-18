// Phần "Xem Chút" — viral clip Chè Chút 1:37 (không phải TVC; TVC khai trương 50s nằm dưới banner) — ngay sau Câu chuyện. Video tự phát (tắt tiếng) khi cuộn tới.
import AutoVideo from "@/components/video/AutoVideo";

export default function TvcSection() {
  return (
    <section id="tvc" aria-labelledby="tvc-title" className="on-dark relative overflow-hidden bg-brown-deep py-20 text-cream md:py-28">
      <div aria-hidden className="pattern-layer edges white opacity-[0.09]">
        <i />
      </div>
      <div className="relative mx-auto max-w-[1320px] px-4 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 id="tvc-title" className="title-gilroy text-[clamp(2.4rem,5.6vw,4.6rem)] text-yellow">
            XEM CHÚT
          </h2>
          <p className="max-w-[44ch] text-[17px] leading-relaxed text-cream/90 md:text-lg">
            Một phút rưỡi để biết vì sao nhà Chút hay nói “Chờ{"\u00A0"}Chút!”.
          </p>
        </div>
        <AutoVideo
          className="mx-auto mt-10 w-full max-w-[min(100%,calc((100svh-230px)*16/9))]"
          clip={{ id: "tvc", youtubeId: "VvA0c4uldak", poster: "/video/tvc-che-chut-poster.jpg", title: "Viral clip Chè Chút", duration: "1:37" }}
        />
      </div>
    </section>
  );
}
