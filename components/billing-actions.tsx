"use client";
import { useState } from "react";
import { Button } from "@/components/ui";
import { PACKAGES } from "@/lib/manual-pay";

async function go(path: string, body?: object) {
  const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const j = await r.json();
  if (!r.ok || !j.url) throw new Error(j.error ?? "Gagal");
  window.location.href = j.url;
}

const PLANS = PACKAGES;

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
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {PLANS.map((p) => (
            <li key={p.item} className="grid gap-2 rounded-lg border border-border bg-surface p-5">
              <h3 className="text-lg">{p.name}</h3>
              <p>RM{p.price} sebulan, {p.credits.toLocaleString("ms-MY")} minit</p>
              <p className="text-text-muted">{p.note}</p>
              <Button onClick={run(p.item, "/api/billing/checkout", { item: p.item })} loading={busy === p.item}>Langgan dengan kad</Button>
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="text-danger">{error}</p>}
    </div>
  );
}
