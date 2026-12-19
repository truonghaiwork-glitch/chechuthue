import { supabaseServer } from "@/lib/supabase/server";
import { loyaltyAdjust } from "../../actions";
import { ActionForm, LoyaltyTable, QuickQtyInput, field, label, type LoyaltyRow } from "../../ui";

export default async function LoyaltyAdmin() {
  const sb = (await supabaseServer())!;
  const { data } = await sb.from("loyalty").select("*").order("updated_at", { ascending: false }).limit(50);
  const rows = (data ?? []) as LoyaltyRow[];
  const readyToRedeem = rows.filter((r) => r.cups >= 5).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-brown">Tích điểm</h1>
          <p className="mt-1 text-[14px] text-brown-soft">Mua 5 chén tặng 1 chén — nhập SĐT khách để cộng hoặc đổi điểm tại quầy.</p>
        </div>
        {readyToRedeem > 0 && (
          <span className="rounded-full bg-yellow px-3.5 py-1.5 text-[13px] font-extrabold text-brown-deep">
            {readyToRedeem} khách đang đủ điểm đổi quà
          </span>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-[22px] border border-brown/12 bg-cream p-5 shadow-[0_14px_34px_-26px_rgb(43_20_11/0.45)] md:p-6" aria-labelledby="l-add">
          <h2 id="l-add" className="font-display text-xl font-extrabold text-red">
            Cộng chén
          </h2>
          <p className="mt-1 text-[14px] text-brown-soft">Cộng số chén khách vừa mua vào tài khoản theo số điện thoại.</p>
          <ActionForm action={loyaltyAdjust} submitLabel="Cộng điểm" className="mt-4 space-y-3.5">
            <input type="hidden" name="op" value="add" />
            <label className={label}>
              Số điện thoại khách
              <input
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="off"
                spellCheck={false}
                placeholder="0901 234 567"
                required
                className={`${field} tabular`}
              />
            </label>
            <QuickQtyInput name="qty" />
          </ActionForm>
        </section>

        <section className="rounded-[22px] border border-brown/12 bg-cream p-5 shadow-[0_14px_34px_-26px_rgb(43_20_11/0.45)] md:p-6" aria-labelledby="l-redeem">
          <h2 id="l-redeem" className="font-display text-xl font-extrabold text-red">
            Đổi chén tặng
          </h2>
          <p className="mt-1 text-[14px] text-brown-soft">Trừ 5 chén đã tích và ghi nhận 1 chén tặng đã trao cho khách.</p>
          <ActionForm action={loyaltyAdjust} submitLabel="Đánh dấu đã đổi" className="mt-4 space-y-3.5">
            <input type="hidden" name="op" value="redeem" />
            <label className={label}>
              Số điện thoại khách
              <input
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="off"
                spellCheck={false}
                placeholder="0901 234 567"
                required
                className={`${field} tabular`}
              />
            </label>
            <label className="flex min-h-11 items-center gap-2.5 rounded-[12px] bg-paper/70 px-3 text-[14px] font-semibold text-brown">
              <input type="checkbox" name="confirm" required className="size-4 accent-[var(--chut-red)]" />
              Khách đã nhận chén tặng (trừ 5 chén)
            </label>
          </ActionForm>
        </section>
      </div>

      <section aria-labelledby="l-list">
        <h2 id="l-list" className="font-display text-xl font-extrabold text-brown">
          Cập nhật gần đây
        </h2>
        <LoyaltyTable rows={rows} />
      </section>
    </div>
  );
}
