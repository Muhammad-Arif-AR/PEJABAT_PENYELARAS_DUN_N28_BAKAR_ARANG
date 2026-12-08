import { EXPORT_KEEP_DAYS, PLAN_CREDITS, PRICE_MYR, TOPUP_CREDITS } from "@/lib/billing";

const TIERS = [
  { name: "Percuma", who: "Untuk mencuba", price: "RM0", per: "", minutes: 60, points: ["60 minit video sebulan", "Tera air kecil pada eksport", "Kamus nama khas & ejaan baku", `Muat turun disimpan ${EXPORT_KEEP_DAYS.free} hari`] },
  { name: "Permulaan", who: "Untuk pencipta seorang", price: `RM${PRICE_MYR.starter_month}`, per: "/bulan", minutes: PLAN_CREDITS.starter.month, points: [`${PLAN_CREDITS.starter.month} minit video sebulan`, "Tanpa tera air", "Kamus & tetapan ejaan", `Muat turun disimpan ${EXPORT_KEEP_DAYS.starter} hari`] },
  { name: "Pro", who: "Untuk pejabat & penerbit kerap", price: `RM${PRICE_MYR.pro_month}`, per: "/bulan", minutes: PLAN_CREDITS.pro.month, points: [`${PLAN_CREDITS.pro.month} minit video sebulan`, "Tanpa tera air", `Tahunan RM${PRICE_MYR.pro_year} (2 bulan percuma)`, `Muat turun disimpan ${EXPORT_KEEP_DAYS.pro} hari`] },
];

export function PricingTable() {
  return (
    <div>
      <ul className="grid gap-4 md:grid-cols-3">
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
        1 kredit = 1 minit video sumber. Tambah {TOPUP_CREDITS} minit bila-bila masa: RM{PRICE_MYR.topup_100}, bayar dengan kad atau FPX.
        Kos ditunjuk sebelum anda mula. Batal langganan dengan satu klik; projek dan kapsyen anda kekal boleh dibuka selepas itu.
      </p>
    </div>
  );
}
