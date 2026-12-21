import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { listPaymentsForAdmin } from "@/lib/data";
import { appAdminEmail } from "@/lib/app-admin";
import { packageFor } from "@/lib/manual-pay";
import { PageHeader, Panel } from "@/components/ui";
import { DecideForm, StatusPill } from "@/components/manual-pay";

export const metadata: Metadata = { title: "Sahkan bayaran", robots: { index: false } };
export const dynamic = "force-dynamic";

const when = (iso: string | null) => iso
  ? new Date(iso).toLocaleString("ms-MY", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kuala_Lumpur" })
  : "–";

export default async function AdminPayments() {
  if (!(await appAdminEmail())) notFound();
  const all = await listPaymentsForAdmin();
  const pending = all.filter((p) => p.status === "pending");
  const done = all.filter((p) => p.status !== "pending");
  return (
    <>
      <PageHeader title="Sahkan bayaran TNG" />
      <div className="grid gap-6">
        <Panel className="grid gap-3">
          <h2 className="text-lg">Menunggu ({pending.length})</h2>
          <p className="text-text-muted">Luluskan hanya selepas wang itu kelihatan dalam e-dompet TNG anda, dengan jumlah dan rujukan yang sama. Tangkapan skrin boleh dipalsukan.</p>
          {pending.length === 0 ? <p>Tiada bayaran menunggu.</p> : (
            <ul className="grid gap-4">
              {pending.map((p) => (
                <li key={p.id} className="grid gap-3 rounded-lg border border-border p-4 lg:grid-cols-[1fr_auto] lg:items-center">
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3 xl:grid-cols-6">
                    <div><dt className="text-xs text-text-muted">Rujukan</dt><dd className="font-mono">{p.reference}</dd></div>
                    <div><dt className="text-xs text-text-muted">Jumlah</dt><dd className="font-semibold">RM{p.amountMyr}</dd></div>
                    <div><dt className="text-xs text-text-muted">Pakej</dt><dd>{packageFor(p.item)?.name}</dd></div>
                    <div><dt className="text-xs text-text-muted">Ruang kerja</dt><dd>{p.workspaceName ?? "–"}</dd></div>
                    <div><dt className="text-xs text-text-muted">No. transaksi</dt><dd className="break-all">{p.payerRef ?? "belum diisi"}</dd></div>
                    <div><dt className="text-xs text-text-muted">Dibuat</dt><dd>{when(p.createdAt)}</dd></div>
                  </dl>
                  <DecideForm p={p} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
        {done.length > 0 && (
          <Panel className="grid gap-2">
            <h2 className="text-lg">Terkini</h2>
            <ul className="grid gap-2">
              {done.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-2">
                  <span className="font-mono">{p.reference}</span><span>RM{p.amountMyr}</span><span>{packageFor(p.item)?.name}</span>
                  <span>{p.workspaceName}</span><StatusPill p={p} /><span className="text-text-muted">{when(p.decidedAt)}</span>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>
    </>
  );
}
