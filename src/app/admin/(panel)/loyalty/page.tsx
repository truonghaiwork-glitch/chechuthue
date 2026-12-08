import { supabaseServer } from "@/lib/supabase/server";
import { loyaltyAdjust } from "../../actions";
import { ActionForm, field, label } from "../../ui";

type Row = { phone: string; cups: number; redeemed: number; updated_at: string };

export default async function LoyaltyAdmin() {
  const sb = (await supabaseServer())!;
  const { data } = await sb.from("loyalty").select("*").order("updated_at", { ascending: false }).limit(50);
  const rows = (data ?? []) as Row[];

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-extrabold text-brown">Tích điểm</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-[20px] bg-cream p-5 md:p-6" aria-labelledby="l-add">
          <h2 id="l-add" className="font-display text-xl font-extrabold text-red">
            Cộng chén
          </h2>
          <ActionForm action={loyaltyAdjust} submitLabel="Cộng điểm" className="mt-4 space-y-3">
            <input type="hidden" name="op" value="add" />
            <label className={label}>
              Số điện thoại khách
              <input name="phone" type="tel" inputMode="tel" autoComplete="off" spellCheck={false} required className={`${field} tabular`} />
            </label>
            <label className={label}>
              Số chén vừa mua
              <input name="qty" type="number" min={1} max={50} defaultValue={1} className={field} />
            </label>
          </ActionForm>
        </section>
        <section className="rounded-[20px] bg-cream p-5 md:p-6" aria-labelledby="l-redeem">
          <h2 id="l-redeem" className="font-display text-xl font-extrabold text-red">
            Đổi chén tặng
          </h2>
          <p className="mt-1 text-[15px] text-brown-soft">Trừ 5 chén đã tích, ghi nhận 1 chén tặng đã đổi.</p>
          <ActionForm action={loyaltyAdjust} submitLabel="Đánh dấu đã đổi" className="mt-4 space-y-3">
            <input type="hidden" name="op" value="redeem" />
            <label className={label}>
              Số điện thoại khách
              <input name="phone" type="tel" inputMode="tel" autoComplete="off" spellCheck={false} required className={`${field} tabular`} />
            </label>
            <label className="flex min-h-11 items-center gap-2 text-[15px] text-brown">
              <input type="checkbox" name="confirm" required className="size-4 accent-[var(--chut-red)]" /> Khách đã nhận chén tặng (trừ 5 chén)
            </label>
          </ActionForm>
        </section>
      </div>

      <section aria-labelledby="l-list">
        <h2 id="l-list" className="font-display text-xl font-extrabold text-brown">
          Cập nhật gần đây
        </h2>
        <table className="tabular mt-3 w-full overflow-hidden rounded-[16px] bg-cream text-left text-[15px] text-brown">
          <thead className="bg-red/10">
            <tr>
              <th className="px-4 py-3">SĐT</th>
              <th className="px-4 py-3">Đang tích</th>
              <th className="px-4 py-3">Đã đổi</th>
              <th className="hidden px-4 py-3 sm:table-cell">Cập nhật</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.phone} className="border-t border-brown/12">
                <td className="px-4 py-3">{r.phone}</td>
                <td className="px-4 py-3">
                  {r.cups} {r.cups >= 5 && <span className="ml-1 rounded-full bg-yellow px-2 py-0.5 text-[13px] font-bold text-brown-deep">Đủ đổi</span>}
                </td>
                <td className="px-4 py-3">{r.redeemed}</td>
                <td className="hidden px-4 py-3 sm:table-cell">{new Date(r.updated_at).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-brown-soft">
                  Chưa có khách nào tích điểm.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
