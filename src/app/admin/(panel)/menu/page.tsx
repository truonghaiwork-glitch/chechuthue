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

const check = "inline-flex min-h-11 items-center gap-2 text-[15px] text-brown";

export default async function MenuAdmin() {
  const sb = (await supabaseServer())!;
  const [{ data: products }, { data: cats }] = await Promise.all([
    sb.from("products").select("*").order("sort"),
    sb.from("categories").select("*").order("sort"),
  ]);

  return (
    <div className="space-y-12">
      <h1 className="font-display text-3xl font-extrabold text-brown">Menu</h1>
      {!products?.length && <p className="text-brown-soft">Chưa có dữ liệu. Chạy supabase/seed.sql trước (xem README).</p>}
      {(cats as Cat[] | null)?.map((c) => (
        <section key={c.id} aria-labelledby={`cat-${c.id}`} className="rounded-[20px] bg-cream p-5 md:p-6">
          <h2 id={`cat-${c.id}`} className="font-display text-2xl font-extrabold text-red">
            {c.name}
          </h2>
          <ActionForm action={saveLine} className="mt-4 grid gap-3 md:grid-cols-2">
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
              <input name="met_price" type="number" min={0} step={1000} defaultValue={c.met_price} className={field} />
            </label>
            <label className={label}>
              Ảnh set (tuỳ chọn)
              <input name="met_image" type="file" accept="image/*" className="mt-1 block text-[14px]" />
            </label>
          </ActionForm>

          <ul className="mt-6 divide-y divide-brown/15">
            {(products as Row[] | null)
              ?.filter((p) => p.line_id === c.id)
              .map((p) => (
                <li key={p.id} className="py-5">
                  <ActionForm action={saveProduct} className="grid gap-3 md:grid-cols-[80px_minmax(0,1fr)_minmax(0,1fr)]">
                    <input type="hidden" name="id" value={p.id} />
                    <div className="relative size-20 overflow-hidden rounded-[12px] bg-paper">
                      {p.image_url && <Image src={p.image_url} alt={p.name} fill sizes="80px" className="object-contain" />}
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
                          Giá M
                          <input name="price_m" type="number" min={0} step={1000} defaultValue={p.price_m} className={field} />
                        </label>
                        <label className={label}>
                          Giá L
                          <input name="price_l" type="number" min={0} step={1000} defaultValue={p.price_l} className={field} />
                        </label>
                      </div>
                      <div className="flex flex-wrap gap-x-5">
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
                      <label className={label}>
                        Đổi ảnh chén 45° (PNG tách nền)
                        <input name="image" type="file" accept="image/*" className="mt-1 block text-[14px]" />
                      </label>
                      <label className={label}>
                        Đổi ảnh chụp từ trên
                        <input name="topshot" type="file" accept="image/*" className="mt-1 block text-[14px]" />
                      </label>
                    </div>
                  </ActionForm>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
