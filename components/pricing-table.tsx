import { EXPORT_KEEP_DAYS, FREE_CREDITS, PLAN_CREDITS, PLAN_NAME, PRICE_MYR } from "@/lib/billing";

const n = (x: number) => x.toLocaleString("ms-MY");
const TIERS = [
  { name: PLAN_NAME.free, who: "Untuk mencuba", price: "RM0", per: "", points: [`${n(FREE_CREDITS)} minit video sebulan`, "Tera air kecil pada eksport", "Kamus nama khas & ejaan baku", `Muat turun disimpan ${EXPORT_KEEP_DAYS.free} hari`] },
  { name: PLAN_NAME.starter, who: "Untuk pencipta seorang", price: `RM${PRICE_MYR.starter_month}`, per: "/bulan", points: [`${n(PLAN_CREDITS.starter.month)} minit video sebulan`, "Tanpa tera air", `Muat turun disimpan ${EXPORT_KEEP_DAYS.starter} hari`] },
  { name: PLAN_NAME.plus, who: "Untuk pencipta aktif", price: `RM${PRICE_MYR.plus_month}`, per: "/bulan", points: [`${n(PLAN_CREDITS.plus.month)} minit video sebulan`, "Tanpa tera air", `Muat turun disimpan ${EXPORT_KEEP_DAYS.plus} hari`] },
  { name: PLAN_NAME.pro, who: "Untuk pejabat & penerbit kerap", price: `RM${PRICE_MYR.pro_month}`, per: "/bulan", points: [`${n(PLAN_CREDITS.pro.month)} minit video sebulan`, "Tanpa tera air", `Muat turun disimpan ${EXPORT_KEEP_DAYS.pro} hari`] },
  { name: PLAN_NAME.business, who: "Untuk agensi & banyak saluran", price: `RM${PRICE_MYR.business_month}`, per: "/bulan", points: [`${n(PLAN_CREDITS.business.month)} minit video sebulan`, "Tanpa tera air", `Muat turun disimpan ${EXPORT_KEEP_DAYS.business} hari`] },
];

export function PricingTable() {
  return (
    <div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {TIERS.map((t) => (
          <li key={t.name} className="rounded-lg border border-border bg-surface p-6 text-left">
            <h3 className="text-lg font-semibold">{t.name}</h3>
            <p className="text-sm text-text-muted">{t.who}</p>
            <p className="mt-4"><span className="text-xl">{t.price}</span><span className="text-text-muted">{t.per}</span></p>
            <ul className="mt-4 space-y-2 text-sm text-text-muted">
              {t.points.map((p) => <li key={p}>• {p}</li>)}
            </ul>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-text-muted">
        1 kredit = 1 minit video sumber. Minit bulanan yang tidak habis kekal 60 hari. Kos ditunjuk sebelum anda mula.
        Jika pelan tamat, projek dan kapsyen anda kekal boleh dibuka.
      </p>
    </div>
  );
}
