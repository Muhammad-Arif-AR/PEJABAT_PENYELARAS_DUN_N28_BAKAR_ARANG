import type { Metadata } from "next";
import { getCreditBalance, getWorkspace } from "@/lib/data";
import { PageHeader, Panel } from "@/components/ui";

export const metadata: Metadata = { title: "Pelan & kredit" };
export const dynamic = "force-dynamic";

export default async function Billing() {
  const [ws, balance] = await Promise.all([getWorkspace(), getCreditBalance()]);
  return (
    <>
      <PageHeader title="Pelan & kredit" />
      <Panel className="max-w-md">
        <p className="text-text-muted">Pelan semasa</p>
        <p className="text-lg capitalize">{ws.plan === "free" ? "Percuma" : ws.plan}</p>
        <p className="mt-4 text-text-muted">Baki kredit</p>
        <p className="text-xl">{balance} <span className="text-sm text-text-muted">kredit (1 kredit = 1 minit video)</span></p>
        <p className="mt-4 text-xs text-text-subtle">Pelan berbayar dan tambah kredit melalui Stripe (kad dan FPX) akan disambung dalam langkah backend (S11). Harga ditetapkan dalam /replica-launch.</p>
      </Panel>
    </>
  );
}
