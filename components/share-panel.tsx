"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { setSharingAction } from "@/app/actions";
import { Button, Panel } from "@/components/ui";

// S07 share control: a public, read-only gallery of this project's clips at /s/<slug>.
export function SharePanel({ projectId, url }: { projectId: string; url: string | null }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    if (!url) return;
    await navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <Panel className="mb-6 grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base">Kongsi melalui pautan</h2>
          <p className="text-sm text-text-muted">
            {url ? "Sesiapa yang ada pautan ini boleh menonton klip. Pautan asal video, nama fail dan kredit tidak ditunjukkan."
              : "Projek ini peribadi. Hidupkan perkongsian untuk dapatkan pautan tonton sahaja."}
          </p>
        </div>
        <form action={setSharingAction}>
          <input type="hidden" name="id" value={projectId} />
          <input type="hidden" name="on" value={url ? "0" : "1"} />
          <Button variant={url ? "ghost" : "secondary"} size="sm">{url ? "Hentikan perkongsian" : "Kongsi projek"}</Button>
        </form>
      </div>
      {url && (
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="share-url" className="sr-only">Pautan kongsi</label>
          <input id="share-url" readOnly value={url} onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 rounded-md border border-border bg-surface-raised px-3 py-1.5 text-sm" />
          <Button type="button" variant="secondary" size="sm" onClick={copy}>
            {copied ? <><Check size={14} aria-hidden />Disalin</> : <><Copy size={14} aria-hidden />Salin pautan</>}
          </Button>
          <span aria-live="polite" className="sr-only">{copied ? "Pautan disalin" : ""}</span>
        </div>
      )}
    </Panel>
  );
}
