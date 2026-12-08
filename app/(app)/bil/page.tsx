import { PricingTable } from "@/components/pricing-table";
import type { Metadata } from "next";
import { getCreditBalance, getWorkspace } from "@/lib/data";
import { PageHeader, Panel } from "@/components/ui";
import { BillingActions } from "@/components/billing-actions";
import { stripeOn, supabaseOn } from "@/lib/env";

export const metadata: Metadata = { title: "Pelan & kredit" };
export const dynamic = "force-dynamic";

const PLAN_NAME = { free: "Percuma", starter: "Permulaan", pro: "Pro", business: "Perniagaan" } as const;

export default async function Billing({ searchParams }: { searchParams: Promise<{ berjaya?: string }> }) {
  const [ws, balance, sp] = await Promise.all([getWorkspace(), getCreditBalance(), searchParams]);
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
          <div><p className="text-text-muted">Pelan semasa</p><p className="text-lg">{PLAN_NAME[ws.plan]}</p></div>
          <div><p className="text-text-muted">Baki kredit</p><p className="text-xl">{balance} <span className="text-sm text-text-muted">minit video</span></p></div>
        </Panel>
        {stripeOn && supabaseOn ? (
          <BillingActions hasSubscription={hasSubscription} />
        ) : (
          <p className="text-text-muted">Pembayaran belum disambung (tiada kunci Stripe).</p>
        )}
        <PricingTable />
      </div>
    </>
  );
}
