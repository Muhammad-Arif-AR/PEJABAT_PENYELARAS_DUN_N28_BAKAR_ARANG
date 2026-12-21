"use client";
import { useState, useTransition } from "react";
import type { BumperKind } from "@/lib/brand";
import { BUMPER_MAX_SEC, BUMPER_TYPES, MAX_BUMPER_BYTES } from "@/lib/brand";
import { setBrandBumperAction, type FormState } from "@/app/settings-actions";
import { Button } from "@/components/ui";

const NAME: Record<BumperKind, string> = { intro: "Intro", outro: "Outro" };

// One intro or outro: the file goes straight to storage (signed PUT), then the server checks it.
export function BumperField({ kind, url, storageOn }: { kind: BumperKind; url: string | null; storageOn: boolean }) {
  const [state, setState] = useState<FormState>({});
  const [busy, setBusy] = useState(false);
  const [, start] = useTransition();
  const id = `bumper-${kind}`;
  const name = NAME[kind];

  async function upload(file: File) {
    if (!BUMPER_TYPES[file.type]) return setState({ error: "Fail mesti video MP4, MOV atau WebM." });
    if (file.size > MAX_BUMPER_BYTES) return setState({ error: "Fail terlalu besar. Hadnya 50 MB." });
    setBusy(true);
    setState({});
    try {
      const r = await fetch("/api/jenama/klip", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, size: file.size, type: file.type }),
      });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) return setState({ error: body.error ?? "Muat naik tidak dapat dimulakan." });
      const put = await fetch(body.url, { method: "PUT", headers: { "content-type": file.type }, body: file });
      if (!put.ok) return setState({ error: "Muat naik gagal. Cuba lagi." });
      setState(await setBrandBumperAction(kind, body.key));
    } catch {
      setState({ error: "Muat naik gagal. Semak sambungan internet dan cuba lagi." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid content-start gap-2">
      <label htmlFor={id} className="text-xs font-medium text-text-muted">{name} (video, {BUMPER_MAX_SEC} saat pertama digunakan)</label>
      {url && <video src={url} controls preload="metadata" className="aspect-video w-48 rounded-md bg-black" aria-label={`${name} semasa`} />}
      <input id={id} type="file" accept={Object.keys(BUMPER_TYPES).join(",")} disabled={!storageOn || busy}
        aria-describedby={storageOn ? undefined : `${id}-off`}
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void upload(f); }}
        className="block w-full text-sm file:mr-3 file:rounded-md file:border file:border-border-input file:bg-surface file:px-3 file:py-2 disabled:opacity-60" />
      {!storageOn && <p id={`${id}-off`} className="text-text-muted">Perlu storan fail (R2) disambung dahulu.</p>}
      {busy && <p role="status" className="text-text-muted">Memuat naik {name.toLowerCase()}…</p>}
      {url && (
        <div>
          <Button type="button" variant="secondary" disabled={busy}
            onClick={() => start(async () => setState(await setBrandBumperAction(kind, null)))}>Buang {name.toLowerCase()}</Button>
        </div>
      )}
      {state.error && <p role="alert" className="text-danger">{state.error}</p>}
      {state.ok && <p role="status" className="text-success">{state.ok}</p>}
    </div>
  );
}
