"use client";
import { useState } from "react";
import { Button } from "@/components/ui";

async function go(path: string, body?: object) {
  const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const j = await r.json();
  if (!r.ok || !j.url) throw new Error(j.error ?? "Gagal");
  window.location.href = j.url;
}

const PLANS = [
  { item: "starter_month", name: "Permulaan", credits: "150 minit sebulan", note: "1 pengguna" },
  { item: "pro_month", name: "Pro", credits: "300 minit sebulan", note: "2 pengguna, templat jenama" },
  { item: "pro_year", name: "Pro tahunan", credits: "3600 minit setahun", note: "Bayar sekali setahun" },
] as const;

export function BillingActions({ hasSubscription }: { hasSubscription: boolean }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = (key: string, path: string, body?: object) => async () => {
    setBusy(key); setError(null);
    try { await go(path, body); } catch (e) { setError(e instanceof Error ? e.message : "Gagal"); setBusy(null); }
  };
  return (
    <div className="grid gap-6">
      {hasSubscription ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={run("portal", "/api/billing/portal")} loading={busy === "portal"}>Urus langganan</Button>
          <span className="text-text-muted">Tukar pelan, kemas kini kad atau batal dalam satu klik.</span>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-3">
          {PLANS.map((p) => (
            <li key={p.item} className="grid gap-2 rounded-lg border border-border bg-surface p-5">
              <h3 className="text-lg">{p.name}</h3>
              <p>{p.credits}</p>
              <p className="text-text-muted">{p.note}</p>
              <Button onClick={run(p.item, "/api/billing/checkout", { item: p.item })} loading={busy === p.item}>Pilih</Button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={run("topup", "/api/billing/checkout", { item: "topup_100" })} loading={busy === "topup"}>Tambah 100 kredit</Button>
        <span className="text-text-muted">Bayar dengan kad atau FPX. Kredit tambahan sah 12 bulan.</span>
      </div>
      {error && <p role="alert" className="text-danger">{error}</p>}
    </div>
  );
}
