"use client";
import { GENRES } from "@/lib/genre";
import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createProjectAction, type CreateState } from "@/app/actions";
import { billableMs, checkRange } from "@/lib/range";
import { creditsFor, formatDuration } from "@/lib/credits";
import { checkLink } from "@/lib/sources";
import { Button, Panel } from "@/components/ui";
import { cn } from "@/lib/cn";
import { uploadFile } from "@/lib/uploader";

type Source = "url" | "upload";

function Segmented<T extends string>({ name, label, value, options, onChange }:
  { name: string; label: string; value: T; options: Array<[T, string]>; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-1 text-xs font-medium text-text-muted">{label}</legend>
      <div className="inline-flex flex-wrap rounded-md border border-border-input bg-bg p-0.5">
        {options.map(([v, l]) => (
          <label key={v} className={cn("cursor-pointer rounded-sm px-3 py-2 text-text-muted has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus",
            value === v && "bg-surface-raised text-text")}>
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} className="sr-only" />{l}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// Read a video's duration in the browser, without uploading it.
function probeDuration(src: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const v = document.createElement("video");
    v.preload = "metadata";
    const t = setTimeout(() => reject(new Error("timeout")), 15000);
    v.onloadedmetadata = () => { clearTimeout(t); Number.isFinite(v.duration) ? resolve(v.duration * 1000) : reject(new Error("no duration")); };
    v.onerror = () => { clearTimeout(t); reject(new Error("unreadable")); };
    v.src = src;
  });
}

export function NewProjectForm({ initialLink, startWithUpload, balance, uploads }: { initialLink: string; startWithUpload: boolean; balance: number; uploads: boolean }) {
  const [state, action, pending] = useActionState<CreateState, FormData>(createProjectAction, {});
  const [source, setSource] = useState<Source>(initialLink ? "url" : "upload");
  const [link, setLink] = useState(initialLink);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [probing, setProbing] = useState(false);
  const [manualMin, setManualMin] = useState("");
  const [useRange, setUseRange] = useState(false);
  const [rangeFrom, setRangeFrom] = useState("");
  const [rangeTo, setRangeTo] = useState("");
  const [language, setLanguage] = useState<"auto" | "ms" | "en" | "ms-en">("ms");
  const [aspect, setAspect] = useState<"9:16" | "1:1" | "16:9">("9:16");
  const [title, setTitle] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [sourceKey, setSourceKey] = useState("");
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => { if (startWithUpload) fileRef.current?.click(); }, [startWithUpload]);

  async function probeLink(raw: string) {
    const c = checkLink(raw);
    setDurationMs(null);
    if (!c.ok) { setLinkError(c.reason); return; }
    setLinkError(null);
    setProbing(true);
    try { setDurationMs(await probeDuration(c.url.toString())); } catch { setLinkError("Tempoh video tidak dapat dibaca dari pautan ini. Isi tempoh secara manual di bawah."); }
    setProbing(false);
  }
  useEffect(() => { if (initialLink) void probeLink(initialLink); }, [initialLink]);

  async function onFile(f: File | undefined) {
    if (!f) return;
    setFileName(f.name);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
    setDurationMs(null);
    setProbing(true);
    const url = URL.createObjectURL(f);
    try { setDurationMs(await probeDuration(url)); } catch { setLinkError("Fail ini tidak dapat dibaca sebagai video."); }
    URL.revokeObjectURL(url);
    setProbing(false);
    if (uploads) {
      // start uploading straight away, while the user fills in the settings
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setSourceKey(""); setUploadError(null); setUploadPct(0);
      try { setSourceKey(await uploadFile(f, setUploadPct, ctrl.signal)); }
      catch { if (!ctrl.signal.aborted) { setUploadError("Muat naik gagal. Pilih fail sekali lagi untuk cuba semula."); setUploadPct(null); } }
    }
  }

  const effectiveMs = durationMs ?? (Number(manualMin) > 0 ? Number(manualMin) * 60000 : null);
  const rangeCheck = useRange && effectiveMs ? checkRange(effectiveMs, rangeFrom, rangeTo) : null;
  const rangeError = rangeCheck && !rangeCheck.ok && (rangeFrom || rangeTo) ? rangeCheck.error : null;
  const needed = effectiveMs ? creditsFor(billableMs(effectiveMs, rangeCheck?.ok ? rangeCheck.range : null)) : null;
  const short = needed !== null && needed > balance;

  return (
    <form action={action} className="grid max-w-2xl gap-6">
      <input type="hidden" name="sourceType" value={source} />
      <input type="hidden" name="durationMs" value={effectiveMs ?? ""} />
      <input type="hidden" name="fileName" value={fileName} />
      <input type="hidden" name="sourceKey" value={sourceKey} />

      <Panel className="grid gap-4">
        <Segmented name="src" label="Sumber video" value={source} onChange={(v) => { setSource(v); setDurationMs(null); setLinkError(null); }}
          options={[["upload", "Muat naik fail"], ["url", "Pautan fail video"]]} />
        {source === "upload" ? (
          <div>
            <label htmlFor="file" className="mb-1 block text-xs font-medium text-text-muted">Fail video</label>
            <input id="file" ref={fileRef} type="file" accept="video/*" onChange={(e) => onFile(e.target.files?.[0])}
              className="block w-full text-text-muted file:mr-3 file:h-10 file:rounded-md file:border file:border-border file:bg-surface-raised file:px-4 file:font-semibold file:text-text" />
            {!uploads && <p className="mt-1 text-xs text-text-subtle">Dalam mod demo, fail tidak dimuat naik. Kami hanya baca tempohnya.</p>}
            {uploadPct !== null && (
              <div className="mt-3">
                <div role="progressbar" aria-label="Muat naik" aria-valuemin={0} aria-valuemax={100} aria-valuenow={uploadPct} className="h-2 overflow-hidden rounded-pill bg-surface-raised">
                  <div className="h-full bg-accent transition-[width]" style={{ width: `${uploadPct}%` }} />
                </div>
                <p className="mt-1 text-xs text-text-muted" aria-live="polite">{sourceKey ? "Muat naik selesai." : `Memuat naik ${uploadPct}%`}</p>
              </div>
            )}
            {uploadError && <p role="alert" className="mt-1 text-danger">{uploadError}</p>}
          </div>
        ) : (
          <div>
            <label htmlFor="sourceUrl" className="mb-1 block text-xs font-medium text-text-muted">Pautan</label>
            <input id="sourceUrl" name="sourceUrl" value={link} onChange={(e) => { setLink(e.target.value); setLinkError(null); }}
              onBlur={() => link && probeLink(link)} placeholder="https://contoh.my/rakaman.mp4"
              aria-invalid={!!linkError} aria-describedby="link-help"
              className="h-10 w-full rounded-md border border-border-input bg-bg px-3" />
            <p id="link-help" className="mt-1 text-xs text-text-subtle">Pautan terus ke fail video. Pautan YouTube tidak diterima.</p>
          </div>
        )}
        {linkError && <p className="text-danger" role="alert">{linkError}</p>}
        {probing && <p className="text-text-muted" aria-live="polite">Membaca tempoh video...</p>}
        {durationMs === null && !probing && (linkError || (source === "url" && link)) && (
          <div>
            <label htmlFor="manualMin" className="mb-1 block text-xs font-medium text-text-muted">Tempoh video (minit)</label>
            <input id="manualMin" type="number" min={1} max={600} value={manualMin} onChange={(e) => setManualMin(e.target.value)}
              className="h-10 w-32 rounded-md border border-border-input bg-bg px-3" />
          </div>
        )}
        {durationMs !== null && <p className="text-text-muted">Tempoh: <span className="text-text">{formatDuration(durationMs)}</span></p>}
      </Panel>

      <Panel className="grid gap-4">
        <div>
          <label htmlFor="title" className="mb-1 block text-xs font-medium text-text-muted">Tajuk projek</label>
          <input id="title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120}
            placeholder="Cth: Majlis dialog komuniti" className="h-10 w-full rounded-md border border-border-input bg-bg px-3" />
        </div>
        <Segmented name="language" label="Bahasa pertuturan" value={language} onChange={setLanguage}
          options={[["ms", "Bahasa Melayu"], ["ms-en", "Campur BM-EN"], ["en", "English"], ["auto", "Auto"]]} />
        <Segmented name="aspectRatio" label="Nisbah aspek" value={aspect} onChange={setAspect}
          options={[["9:16", "9:16 menegak"], ["1:1", "1:1"], ["16:9", "16:9"]]} />
        <div className="flex flex-wrap gap-4">
          <div>
            <label htmlFor="minClipSec" className="mb-1 block text-xs font-medium text-text-muted">Klip paling pendek (saat)</label>
            <input id="minClipSec" name="minClipSec" type="number" min={5} max={120} defaultValue={15} className="h-10 w-28 rounded-md border border-border-input bg-bg px-3" />
          </div>
          <div>
            <label htmlFor="maxClipSec" className="mb-1 block text-xs font-medium text-text-muted">Klip paling panjang (saat)</label>
            <input id="maxClipSec" name="maxClipSec" type="number" min={10} max={180} defaultValue={90} className="h-10 w-28 rounded-md border border-border-input bg-bg px-3" />
          </div>
        </div>
        <div>
          <label htmlFor="genre" className="mb-1 block text-xs font-medium text-text-muted">Jenis video</label>
          <select id="genre" name="genre" defaultValue="auto" className="h-10 rounded-md border border-border-input bg-bg px-3">
            {GENRES.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
          <p className="mt-1 text-xs text-text-muted">Membantu AI memilih detik yang sesuai dengan jenis kandungan.</p>
        </div>
        <div>
          <label htmlFor="prompt" className="mb-1 block text-xs font-medium text-text-muted">Apa yang perlu dicari? (pilihan)</label>
          <textarea id="prompt" name="prompt" rows={2} maxLength={500} placeholder="Cth: bahagian tentang bantuan banjir dan pendidikan"
            className="w-full rounded-md border border-border-input bg-bg px-3 py-2" />
        </div>
        <div className="grid gap-3">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="useRange" className="accent-accent" checked={useRange} onChange={(e) => setUseRange(e.target.checked)} />
            Proses sebahagian sahaja (bayar untuk bahagian itu sahaja)
          </label>
          {useRange && (
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label htmlFor="rangeFrom" className="mb-1 block text-xs font-medium text-text-muted">Dari minit</label>
                <input id="rangeFrom" name="rangeFrom" type="number" min={0} step="any" placeholder="0" value={rangeFrom}
                  onChange={(e) => setRangeFrom(e.target.value)} aria-describedby="range-help"
                  className="h-10 w-28 rounded-md border border-border-input bg-bg px-3" />
              </div>
              <div>
                <label htmlFor="rangeTo" className="mb-1 block text-xs font-medium text-text-muted">Hingga minit</label>
                <input id="rangeTo" name="rangeTo" type="number" min={1} step="any" placeholder={effectiveMs ? String(Math.floor(effectiveMs / 60000)) : ""} value={rangeTo}
                  onChange={(e) => setRangeTo(e.target.value)} aria-describedby="range-help"
                  className="h-10 w-28 rounded-md border border-border-input bg-bg px-3" />
              </div>
              <p id="range-help" className={rangeError ? "text-danger" : "text-sm text-text-muted"}>
                {rangeError ?? "Kosongkan untuk mula dari awal atau hingga akhir."}
              </p>
            </div>
          )}
        </div>
      </Panel>

      {state.error && (
        <p role="alert" className="text-danger">
          {state.error} {state.needUpgrade && <Link href="/bil" className="underline">Naik taraf pelan</Link>}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-text-muted">
          {needed === null ? "Pilih video untuk lihat kos." : <>Projek ini guna <strong className={short ? "text-danger" : "text-text"}>{needed} kredit</strong> daripada baki {balance}.</>}
          {short && needed !== null && (
            <span className="block text-danger">
              Kredit tidak cukup: perlu {needed - balance} lagi.{" "}
              <Link href="/bil" className="underline">Naik taraf pelan</Link>
            </span>
          )}
        </p>
        <Button type="submit" size="lg" loading={pending} disabled={!effectiveMs || short || probing || !!rangeError || (uploads && source === "upload" && !sourceKey)}>Jana klip</Button>
      </div>
    </form>
  );
}
