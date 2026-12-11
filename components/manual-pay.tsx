"use client";
import { useActionState } from "react";
import type { ManualPayment } from "@/lib/data/types";
import { PACKAGES, packageFor } from "@/lib/manual-pay";
import {
  claimPaymentAction, decidePaymentAction, startManualPaymentAction, type PayState,
} from "@/app/payment-actions";
import { Button, Pill } from "@/components/ui";
import { cn } from "@/lib/cn";

function Status({ s }: { s: PayState }) {
  if (s.error) return <p role="alert" className="text-danger">{s.error}</p>;
  if (s.ok) return <p role="status" className="text-success">{s.ok}</p>;
  return null;
}

export const STATUS: Record<ManualPayment["status"], string> = {
  pending: "Menunggu bayaran", approved: "Diluluskan", rejected: "Ditolak", canceled: "Dibatalkan",
};
export function statusText(p: ManualPayment) {
  return p.status === "pending" && p.paidClaimedAt ? "Menunggu pengesahan" : STATUS[p.status];
}
export function StatusPill({ p }: { p: ManualPayment }) {
  const tone = p.status === "approved" ? "bg-success/15 text-success" : p.status === "rejected" ? "bg-danger/15 text-danger"
    : p.status === "canceled" ? "bg-surface-raised text-text-muted" : "bg-warning/15 text-warning";
  return <Pill className={tone}>{statusText(p)}</Pill>;
}

// Package cards on /bil: each starts a payment and goes to its QR page.
export function TngPackages() {
  const [state, start, pending] = useActionState(startManualPaymentAction, {});
  return (
    <div className="grid gap-3">
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PACKAGES.map((p) => (
          <li key={p.item} className="grid content-between gap-3 rounded-lg border border-border bg-surface p-5">
            <div className="grid gap-1">
              <h3 className="text-lg">{p.name}</h3>
              <p className="text-xl font-semibold">RM{p.price}</p>
              <p>{p.credits.toLocaleString("ms-MY")} minit video, {p.period}</p>
              <p className="text-text-muted">{p.note}</p>
            </div>
            <form action={start}>
              <input type="hidden" name="item" value={p.item} />
              <Button className="w-full" loading={pending} aria-label={`Bayar ${p.name} RM${p.price} dengan TNG`}>Bayar dengan TNG</Button>
            </form>
          </li>
        ))}
      </ul>
      <Status s={state} />
    </div>
  );
}

export function ClaimForm({ id, payerRef }: { id: string; payerRef: string | null }) {
  const [state, claim, pending] = useActionState(claimPaymentAction, {});
  return (
    <form action={claim} className="grid gap-3">
      <input type="hidden" name="id" value={id} />
      <div>
        <label htmlFor="payerRef" className="mb-1 block text-xs font-medium text-text-muted">No. transaksi pada resit TNG</label>
        <input id="payerRef" name="payerRef" required minLength={4} maxLength={64} defaultValue={payerRef ?? ""} autoComplete="off"
          placeholder="cth. 20261210111222333444" className="h-10 w-full max-w-sm rounded-md border border-border-input bg-bg px-3" />
      </div>
      <div><Button loading={pending}>{payerRef ? "Kemas kini" : "Saya sudah bayar"}</Button></div>
      <Status s={state} />
    </form>
  );
}

// One row of the admin queue: approve, or reject with a reason the payer will see.
export function DecideForm({ p }: { p: ManualPayment }) {
  const [state, decide, pending] = useActionState(decidePaymentAction, {});
  const pkg = packageFor(p.item);
  return (
    <form action={decide} className="grid gap-2">
      <input type="hidden" name="id" value={p.id} />
      <div className="flex flex-wrap items-end gap-2">
        <Button name="decision" value="approve" size="sm" loading={pending}
          aria-label={`Luluskan ${p.reference} (${pkg?.name}, RM${p.amountMyr})`}>Luluskan</Button>
        <label className="sr-only" htmlFor={`reason-${p.id}`}>Sebab tolak {p.reference}</label>
        <input id={`reason-${p.id}`} name="reason" maxLength={300} placeholder="Sebab tolak"
          className="h-8 w-44 rounded-md border border-border-input bg-bg px-2 text-sm" />
        <Button name="decision" value="reject" size="sm" variant="secondary" disabled={pending}
          aria-label={`Tolak ${p.reference}`}>Tolak</Button>
      </div>
      <Status s={state} />
    </form>
  );
}

export function PaymentRows({ payments, className }: { payments: ManualPayment[]; className?: string }) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full text-left text-sm">
        <thead className="text-text-muted">
          <tr><th className="py-2 pr-4 font-medium">Rujukan</th><th className="py-2 pr-4 font-medium">Pakej</th><th className="py-2 pr-4 font-medium">Jumlah</th><th className="py-2 pr-4 font-medium">Status</th><th className="py-2 font-medium"><span className="sr-only">Tindakan</span></th></tr>
        </thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p.id} className="border-t border-border">
              <td className="py-2 pr-4 font-mono">{p.reference}</td>
              <td className="py-2 pr-4">{packageFor(p.item)?.name}</td>
              <td className="py-2 pr-4">RM{p.amountMyr}</td>
              <td className="py-2 pr-4"><StatusPill p={p} />{p.status === "rejected" && p.note && <span className="ml-2 text-text-muted">{p.note}</span>}</td>
              <td className="py-2">{p.status === "pending" && <a className="underline" href={`/bil/bayar/${p.id}`} aria-label={`Buka bayaran ${p.reference}`}>Buka</a>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
