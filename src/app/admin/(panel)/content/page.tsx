import { getContent, getMenu } from "@/lib/queries";
import { saveContent } from "../../actions";
import { ActionForm, field, label } from "../../ui";

const SECTION_NAMES: Record<string, string> = {
  hero: "Hero (đầu trang)",
  signature: "Best-seller (Ngọt ngào vị Huế)",
  story: "Câu chuyện",
  menu: "Menu",
  met: "Mẹt Chút (lời giới thiệu)",
  ngoiChut: "Ngồi Chút",
  loyalty: "Tích điểm",
  cta: "Đặt Chè (CTA)",
};
const FIELD_NAMES: Record<string, string> = {
  title: "Tiêu đề",
  slogan: "Slogan",
  intro: "Lời giới thiệu",
  body: "Nội dung",
  subtitle: "Tiêu đề phụ",
};

export default async function ContentAdmin() {
  const [content, menu] = await Promise.all([getContent(), getMenu()]);
  const entries = Object.entries(content);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-brown">Nội dung các phần</h1>
        <p className="mt-1 text-[14px] text-brown-soft">
          Sửa chữ hiển thị trên trang chủ. Bấm <strong>Lưu</strong> ở từng mục — trang chủ tự cập nhật ngay.
        </p>
        <nav aria-label="Nhảy nhanh theo phân khu" className="mt-4 flex flex-wrap gap-1.5">
          {entries.map(([key]) => (
            <a
              key={key}
              href={`#sec-${key}`}
              className="inline-flex min-h-9 items-center rounded-full bg-cream px-3 text-[13px] font-bold text-brown ring-1 ring-brown/15 transition-colors hover:bg-yellow"
            >
              {SECTION_NAMES[key] ?? key}
            </a>
          ))}
          <a
            href="#sec-met-chut"
            className="inline-flex min-h-9 items-center rounded-full bg-cream px-3 text-[13px] font-bold text-brown ring-1 ring-brown/15 transition-colors hover:bg-yellow"
          >
            Mẹt Chút (14 món)
          </a>
        </nav>
      </div>

      {entries.map(([key, value]) => (
        <section
          key={key}
          id={`sec-${key}`}
          className="scroll-mt-24 rounded-[22px] border border-brown/12 bg-cream p-5 shadow-[0_14px_34px_-26px_rgb(43_20_11/0.45)] md:p-6"
          aria-labelledby={`c-${key}`}
        >
          <h2 id={`c-${key}`} className="font-display text-xl font-extrabold text-red">
            {SECTION_NAMES[key] ?? key}
          </h2>
          <ActionForm action={saveContent} className="mt-4 space-y-3">
            <input type="hidden" name="key" value={key} />
            {Object.entries(value as Record<string, unknown>).map(([k, v]) =>
              typeof v === "string" ? (
                <label key={k} className={label}>
                  {FIELD_NAMES[k] ?? k}
                  {v.length > 60 ? (
                    <textarea name={k} defaultValue={v} rows={3} className={`${field} py-2`} />
                  ) : (
                    <input name={k} defaultValue={v} className={field} />
                  )}
                </label>
              ) : Array.isArray(v) ? (
                <fieldset key={k} className="space-y-3">
                  <legend className={label}>Các chương</legend>
                  {[...v, { heading: "", body: "" }].map((ch: { heading: string; body: string }, i: number) => (
                    <div key={i} className="grid gap-2 rounded-[14px] bg-paper p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
                      <input
                        name={`chapters.${i}.heading`}
                        defaultValue={ch.heading}
                        placeholder="Tiêu đề chương (để trống để xoá)"
                        aria-label={`Tiêu đề chương ${i + 1}`}
                        className={field}
                      />
                      <textarea
                        name={`chapters.${i}.body`}
                        defaultValue={ch.body}
                        rows={3}
                        aria-label={`Nội dung chương ${i + 1}`}
                        className={`${field} py-2`}
                      />
                    </div>
                  ))}
                </fieldset>
              ) : null,
            )}
          </ActionForm>
        </section>
      ))}

      <section
        id="sec-met-chut"
        className="scroll-mt-24 rounded-[22px] border border-brown/12 bg-cream p-5 shadow-[0_14px_34px_-26px_rgb(43_20_11/0.45)] md:p-6"
        aria-labelledby="c-met-chut"
      >
        <h2 id="c-met-chut" className="font-display text-xl font-extrabold text-red">
          Mẹt Chút (giá + 14 món)
        </h2>
        <ActionForm action={saveContent} className="mt-4 grid gap-3 md:grid-cols-2">
          <input type="hidden" name="key" value="met_chut" />
          <label className={label}>
            Giá bán (đ)
            <input name="price" type="number" min={0} step={1000} defaultValue={menu.met.price} className={`${field} tabular`} />
          </label>
          <label className={label}>
            Giá gốc (đ)
            <input name="originalPrice" type="number" min={0} step={1000} defaultValue={menu.met.originalPrice} className={`${field} tabular`} />
          </label>
          <label className={`${label} md:col-span-2`}>
            Danh sách món (mỗi dòng một món, giữ đúng thứ tự để khớp ảnh)
            <textarea name="itemNames" rows={8} defaultValue={menu.met.items.map((i) => i.name).join("\n")} className={`${field} py-2`} />
          </label>
        </ActionForm>
      </section>
    </div>
  );
}
