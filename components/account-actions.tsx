"use client";
import { useState } from "react";
import { Button } from "@/components/ui";

export function AccountActions() {
  const [confirm, setConfirm] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  return (
    <div className="grid gap-8">
      <section className="grid gap-3">
        <h2 className="text-lg">Log keluar</h2>
        <div className="flex flex-wrap gap-3">
          <form action="/auth/keluar" method="post"><Button variant="secondary">Log keluar</Button></form>
          <form action="/auth/keluar?semua=1" method="post"><Button variant="ghost">Log keluar dari semua peranti</Button></form>
        </div>
      </section>
      <section className="grid max-w-md gap-3">
        <h2 className="text-lg">Padam akaun</h2>
        <p className="text-text-muted">Ini memadam akaun anda, ruang kerja yang anda miliki, semua projek, klip dan fail video. Tidak boleh dibatalkan.</p>
        <label htmlFor="confirm" className="text-xs font-medium text-text-muted">Taip PADAM untuk sahkan</label>
        <input id="confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-10 rounded-md border border-border-input bg-bg px-3" />
        <Button variant="danger" disabled={confirm !== "PADAM"} loading={state === "busy"} onClick={async () => {
          setState("busy");
          const r = await fetch("/api/akaun", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ confirm }) });
          if (r.ok) window.location.href = "/"; else setState("error");
        }}>Padam akaun saya</Button>
        {state === "error" && <p role="alert" className="text-danger">Akaun tidak dapat dipadam. Cuba lagi.</p>}
      </section>
    </div>
  );
}
