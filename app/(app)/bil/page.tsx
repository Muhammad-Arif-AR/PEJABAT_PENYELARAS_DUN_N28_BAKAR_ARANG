import { PricingTable } from "@/components/pricing-table";
import type { Metadata } from "next";
import { getCreditBalance, getWorkspace, listMyPayments } from "@/lib/data";
import { PageHeader, Panel } from "@/components/ui";
import { BillingActions } from "@/components/billing-actions";
import { stripeOn, supabaseOn, tngOn } from "@/lib/env";
import { PaymentRows, TngPackages } from "@/components/manual-pay";

export const metadata: Metadata = { title: "Pelan & kredit" };
export const dynamic = "force-dynamic";

const PLAN_NAME = { free: "Percuma", starter: "Permulaan", pro: "Pro", business: "Perniagaan" } as const;

export default async function Billing({ searchParams }: { searchParams: Promise<{ berjaya?: string }> }) {
  const [ws, balance, sp, payments] = await Promise.all([getWorkspace(), getCreditBalance(), searchParams, listMyPayments()]);
  let hasSubscription = false;
  if (supabaseOn) {
    const { userClient } = await import("@/lib/supabase/server");
    const sb = await userClient();
    const { data } = await sb.from("subscriptions").select("status").eq("workspace_id", ws.id).maybeSingle();
    hasSubscription = !!data && data.status !== "canceled";
  }
  return (
    <>
      <PageHeader title="Pelan & kredit" />
      {sp.berjaya && <p role="status" className="mb-4 text-success">Pembayaran diterima. Kredit akan muncul dalam beberapa saat.</p>}
      <div className="grid gap-6">
        <Panel className="flex flex-wrap gap-10">
          <div><p className="text-text-muted">Pelan semasa</p><p className="text-lg">{PLAN_NAME[ws.plan]}</p>
            {ws.planUntil && <p className="text-text-muted">sehingga {new Date(ws.planUntil).toLocaleDateString("ms-MY", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kuala_Lumpur" })}</p>}</div>
          <div><p className="text-text-muted">Baki kredit</p><p className="text-xl">{balance} <span className="text-sm text-text-muted">minit video</span></p></div>
        </Panel>
        {tngOn && (
          <Panel className="grid gap-4">
            <div>
              <h2 className="text-lg">Bayar dengan Touch &apos;n Go atau DuitNow QR</h2>
              <p className="text-text-muted">Pilih pakej, imbas QR dan bayar. Kredit masuk sebaik sahaja bayaran disahkan. Pelan tidak diperbaharui sendiri: bayar semula sebelum tamat untuk menyambung.</p>
            </div>
            <TngPackages />
          </Panel>
        )}
        {payments.length > 0 && (
          <Panel className="grid gap-2">
            <h2 className="text-lg">Bayaran saya</h2>
            <PaymentRows payments={payments} />
          </Panel>
        )}
        {stripeOn && supabaseOn && <BillingActions hasSubscription={hasSubscription} />}
        {!tngOn && !(stripeOn && supabaseOn) && <p className="text-text-muted">Pembayaran belum disediakan.</p>}
        <PricingTable />
      </div>
    </>
  );
}
