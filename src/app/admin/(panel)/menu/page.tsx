import Image from "next/image";
import { supabaseServer } from "@/lib/supabase/server";
import { saveLine, saveProduct } from "../../actions";
import { ActionForm, field, label } from "../../ui";

type Row = {
  id: string;
  name: string;
  line_id: string;
  description: string | null;
  price_m: number;
  price_l: number;
  hot: boolean;
  cold: boolean;
  signature: boolean;
  visible: boolean;
  image_url: string | null;
  sort: number;
};
type Cat = { id: string; name: string; personality: string | null; met_name: string; met_price: number; met_image: string | null };

const check = "inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-brown";

export default async function MenuAdmin() {
  const sb = (await supabaseServer())!;
  const [{ data: products }, { data: cats }] = await Promise.all([
    sb.from("products").select("*").order("sort"),
    sb.from("categories").select("*").order("sort"),
  ]);
  const catList = (cats ?? []) as Cat[];
  const prodList = (products ?? []) as Row[];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-brown">Menu ({prodList.length} món)</h1>
          <p className="mt-1 text-[14px] text-brown-soft">Chỉnh giá, trạng thái hiển thị và ảnh cho từng dòng chè.</p>
        </div>
        {catList.length > 0 && (
          <nav aria-label="Nhảy nhanh theo dòng chè" className="flex flex-wrap gap-1.5">
            {catList.map((c) => (
              <a
                key={c.id}
                href={`#cat-${c.id}`}
                className="inline-flex min-h-10 items-center rounded-full bg-cream px-3.5 text-[14px] font-bold text-brown ring-1 ring-brown/15 transition-colors hover:bg-yellow"
              >
                {c.name}
              </a>
            ))}
          </nav>
        )}
      </div>

      {!prodList.length && (
        <div className="rounded-[18px] border border-brown/12 bg-cream p-6 text-brown-soft">
          Chưa có dữ liệu menu trên Supabase. Chạy <code className="rounded bg-paper px-1.5 py-0.5">supabase/seed.sql</code> trước (xem README).
        </div>
      )}

      {catList.map((c) => {
        const items = prodList.filter((p) => p.line_id === c.id);
        return (
          <section
            key={c.id}
            id={`cat-${c.id}`}
            aria-labelledby={`cat-hd-${c.id}`}
            className="scroll-mt-24 rounded-[22px] border border-brown/12 bg-cream p-5 shadow-[0_14px_34px_-26px_rgb(43_20_11/0.45)] md:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brown/12 pb-3">
              <h2 id={`cat-hd-${c.id}`} className="font-display text-2xl font-extrabold text-red">
                {c.name}
              </h2>
              <span className="rounded-full bg-paper px-3 py-1 text-[13px] font-bold text-brown-soft">
                {items.length} món
              </span>
            </div>

            <ActionForm action={saveLine} submitLabel="Lưu thông tin dòng" className="mt-4 grid gap-3 md:grid-cols-2">
              <input type="hidden" name="id" value={c.id} />
              <label className={label}>
                Tên dòng
                <input name="name" defaultValue={c.name} className={field} />
              </label>
              <label className={label}>
                Câu “tính cách”
                <input name="personality" defaultValue={c.personality ?? ""} className={field} />
              </label>
              <label className={label}>
                Tên set
                <input name="met_name" defaultValue={c.met_name} className={field} />
              </label>
              <label className={label}>
                Giá set (đ)
                <input name="met_price" type="number" min={0} step={1000} defaultValue={c.met_price} className={`${field} tabular`} />
              </label>
              <label className={`${label} md:col-span-2`}>
                Ảnh set (tuỳ chọn, tối đa 5 MB)
                <input name="met_image" type="file" accept="image/*" className="mt-1 block text-[14px]" />
              </label>
            </ActionForm>

            <ul className="mt-6 divide-y divide-brown/12 border-t border-brown/12">
              {items.map((p) => (
                <li key={p.id} className="py-5">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="font-display text-base font-extrabold text-brown">{p.name}</span>
                    {!p.visible && (
                      <span className="rounded-full bg-brown/10 px-2.5 py-0.5 text-[12px] font-bold text-brown-soft">Đang ẩn</span>
                    )}
                    {p.signature && (
                      <span className="rounded-full bg-yellow px-2.5 py-0.5 text-[12px] font-extrabold text-brown-deep">Best-seller</span>
                    )}
                  </div>
                  <ActionForm action={saveProduct} className="grid gap-3 md:grid-cols-[84px_minmax(0,1fr)_minmax(0,1fr)]">
                    <input type="hidden" name="id" value={p.id} />
                    <div className="relative size-[84px] overflow-hidden rounded-[14px] border border-brown/10 bg-paper">
                      {p.image_url && <Image src={p.image_url} alt={p.name} fill sizes="84px" className="object-contain p-1" />}
                    </div>
                    <div className="space-y-3">
                      <label className={label}>
                        Tên món
                        <input name="name" defaultValue={p.name} className={field} />
                      </label>
                      <label className={label}>
                        Mô tả (1 câu)
                        <textarea name="description" defaultValue={p.description ?? ""} rows={2} maxLength={300} className={`${field} py-2`} />
                      </label>
                    </div>
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <label className={label}>
                          Giá M (đ)
                          <input name="price_m" type="number" min={0} step={1000} defaultValue={p.price_m} className={`${field} tabular`} />
                        </label>
                        <label className={label}>
                          Giá L (đ)
                          <input name="price_l" type="number" min={0} step={1000} defaultValue={p.price_l} className={`${field} tabular`} />
                        </label>
                      </div>
                      <div className="flex flex-wrap gap-x-4">
                        <label className={check}>
                          <input type="checkbox" name="cold" defaultChecked={p.cold} className="size-4 accent-[var(--chut-blue)]" /> Lạnh
                        </label>
                        <label className={check}>
                          <input type="checkbox" name="hot" defaultChecked={p.hot} className="size-4 accent-[var(--chut-red)]" /> Nóng
                        </label>
                        <label className={check}>
                          <input type="checkbox" name="signature" defaultChecked={p.signature} className="size-4 accent-[var(--chut-red)]" /> Best-seller
                        </label>
                        <label className={check}>
                          <input type="checkbox" name="visible" defaultChecked={p.visible} className="size-4 accent-[var(--chut-brown)]" /> Hiện trên web
                        </label>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <label className={label}>
                          Ảnh chén 45° (PNG)
                          <input name="image" type="file" accept="image/*" className="mt-1 block w-full text-[13px]" />
                        </label>
                        <label className={label}>
                          Ảnh chụp từ trên
                          <input name="topshot" type="file" accept="image/*" className="mt-1 block w-full text-[13px]" />
                        </label>
                      </div>
                    </div>
                  </ActionForm>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
