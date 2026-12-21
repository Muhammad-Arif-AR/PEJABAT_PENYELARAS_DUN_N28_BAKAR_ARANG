"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { Download, Loader2, X } from "lucide-react";
import type { AspectRatio, Clip, ExportFormat } from "@/lib/data";
import { CAPTION_LANGUAGES, type CaptionLanguage } from "@/lib/languages";
import { formatDuration } from "@/lib/credits";
import { Button, ScorePill, buttonClass } from "@/components/ui";
import { cn } from "@/lib/cn";

type ExportState = { state: "idle" } | { state: "working"; id?: string } | { state: "error"; message: string };

// Asks the worker for a 1080p render (or a translated SRT), polls until it is ready, then
// starts the download.
function WorkerExportButton({ projectId, clip, format, aspect, language }: {
  projectId: string; clip: Clip; format: ExportFormat; aspect: AspectRatio | "asal"; language: CaptionLanguage | "asal";
}) {
  const [s, setS] = useState<ExportState>({ state: "idle" });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  async function poll(id: string) {
    const r = await fetch(`/api/exports/${id}`, { cache: "no-store" }).catch(() => null);
    const j = r?.ok ? await r.json() : null;
    if (j?.status === "ready") {
      setS({ state: "idle" });
      window.location.assign(`/api/exports/${id}/download`);
    } else if (j?.status === "failed") {
      setS({ state: "error", message: j.error ?? "Render gagal." });
    } else {
      timer.current = setTimeout(() => poll(id), 3000);
    }
  }

  async function start() {
    setS({ state: "working" });
    const r = await fetch("/api/exports", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({
        projectId, clipId: clip.id, format,
        ...(format === "mp4" && aspect !== "asal" ? { aspect } : {}),
        ...(language !== "asal" ? { language } : {}),
      }),
    }).catch(() => null);
    const j = r ? await r.json().catch(() => null) : null;
    if (!r?.ok || !j?.id) return setS({ state: "error", message: j?.error ?? "Eksport gagal. Cuba lagi." });
    setS({ state: "working", id: j.id });
    void poll(j.id);
  }

  return (
    <span className="flex flex-col items-end gap-1">
      <button type="button" onClick={start} disabled={s.state === "working"} aria-busy={s.state === "working"}
        className={buttonClass("secondary", "sm")}>
        {s.state === "working"
          ? <><Loader2 size={14} className="animate-spin" aria-hidden />{format === "mp4" ? "Merender…" : "Menterjemah…"}</>
          : format.toUpperCase()}
      </button>
      {s.state === "error" && <span role="alert" className="text-xs text-danger">{s.message}</span>}
    </span>
  );
}

function Preview({ url }: { url: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const play = () => { void ref.current?.play().catch(() => {}); };
  const stop = () => { const v = ref.current; if (v) { v.pause(); v.currentTime = 0; } };
  return (
    <video ref={ref} src={url} muted playsInline loop preload="metadata"
      onMouseEnter={play} onMouseLeave={stop} onFocus={play} onBlur={stop}
      className="absolute inset-0 size-full object-cover" aria-hidden />
  );
}

export function ClipGallery({ projectId, clips, firstLines, mp4Enabled }: {
  projectId: string; clips: Clip[]; firstLines: Record<string, string>; mp4Enabled: boolean;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<"score" | "time">("score");
  const [aspect, setAspect] = useState<AspectRatio | "asal">("asal");
  const [language, setLanguage] = useState<CaptionLanguage | "asal">("asal");
  const sorted = [...clips].sort((a, b) => (sort === "score" ? b.score - a.score : a.startMs - b.startMs));
  const toggle = (id: string) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const chosen = clips.filter((c) => selected.has(c.id));

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-text-muted">
          Susun ikut
          <select value={sort} onChange={(e) => setSort(e.target.value as "score" | "time")}
            className="h-8 rounded-md border border-border-input bg-bg px-2 text-text">
            <option value="score">Skor tertinggi</option>
            <option value="time">Masa dalam video</option>
          </select>
        </label>
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <Button disabled={!chosen.length}><Download size={16} aria-hidden />Eksport {chosen.length ? `${chosen.length} klip` : ""}</Button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 bg-overlay/60" />
            <Dialog.Content className="fixed left-1/2 top-1/2 w-[min(560px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-lg bg-surface-raised p-6 shadow-pop">
              <Dialog.Title className="text-lg">Eksport {chosen.length} klip</Dialog.Title>
              <Dialog.Description className="mt-1 text-text-muted">
                {mp4Enabled
                  ? "MP4 dirender pada 1080p dengan kapsyen. Klip yang sama tidak dirender dua kali."
                  : "Kapsyen SRT boleh dimuat turun sekarang. Video MP4 akan tersedia setelah enjin render disambung."}
              </Dialog.Description>
              <label className="mt-4 flex items-center gap-2 text-sm text-text-muted">
                Bentuk video MP4
                <select value={aspect} onChange={(e) => setAspect(e.target.value as AspectRatio | "asal")}
                  className="h-8 rounded-md border border-border-input bg-bg px-2 text-text">
                  <option value="asal">Sama seperti klip</option>
                  <option value="9:16">9:16 menegak (TikTok, Reels, Shorts)</option>
                  <option value="1:1">1:1 segi empat</option>
                  <option value="16:9">16:9 melintang (YouTube)</option>
                </select>
              </label>
              <label className="mt-3 flex items-center gap-2 text-sm text-text-muted">
                Bahasa kapsyen
                <select value={language} onChange={(e) => setLanguage(e.target.value as CaptionLanguage | "asal")}
                  className="h-8 rounded-md border border-border-input bg-bg px-2 text-text">
                  <option value="asal">Bahasa asal (seperti dituturkan)</option>
                  {CAPTION_LANGUAGES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                </select>
              </label>
              {language !== "asal" && (
                <p className="mt-2 text-xs text-text-muted">
                  Kapsyen diterjemah oleh AI, ayat demi ayat, mengikut masa ayat asal (tanpa sorotan perkataan).
                  Semak terjemahan sebelum menerbitkan. {!mp4Enabled && "Terjemahan tersedia setelah enjin render disambung."}
                </p>
              )}
              <p className="mt-2 text-xs text-text-muted">XML membuka klip sebagai potongan pada video asal anda dalam Premiere Pro atau DaVinci Resolve (30 fps; sambung semula ke fail asal). Bingkai dan kapsyen tidak termasuk: import SRT bersamanya.</p>
              <ul className="mt-4 grid gap-2">
                {chosen.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 rounded-md border border-border p-3">
                    <span className="min-w-0 truncate">{c.title}</span>
                    <span className="flex shrink-0 gap-2">
                      {language === "asal"
                        ? <a href={`/api/klip/${projectId}/${c.id}/srt`} download className={buttonClass("secondary", "sm")}>SRT</a>
                        : mp4Enabled
                          ? <WorkerExportButton key={`srt-${language}`} projectId={projectId} clip={c} format="srt" aspect="asal" language={language} />
                          : <button disabled className={buttonClass("secondary", "sm")} title="Belum tersedia dalam mod demo">SRT</button>}
                      <a href={`/api/klip/${projectId}/${c.id}/xml`} download className={buttonClass("secondary", "sm")}
                        title="Untuk Premiere Pro / DaVinci Resolve">XML</a>
                      {mp4Enabled
                        ? <WorkerExportButton key={`mp4-${aspect}-${language}`} projectId={projectId} clip={c} format="mp4" aspect={aspect} language={language} />
                        : <button disabled className={buttonClass("secondary", "sm")} title="Belum tersedia dalam mod demo">MP4</button>}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex justify-end"><Dialog.Close asChild><Button variant="ghost">Tutup</Button></Dialog.Close></div>
              <Dialog.Close className="absolute right-3 top-3 rounded-md p-1 text-text-muted hover:text-text" aria-label="Tutup"><X size={18} /></Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>

      <ul className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
        {sorted.map((c) => {
          const on = selected.has(c.id);
          return (
            <li key={c.id} className={cn("relative overflow-hidden rounded-lg border border-border bg-surface shadow-card", on && "outline outline-2 outline-accent")}>
              <Link href={`/projek/${projectId}/klip/${c.id}`} className="block focus-visible:outline-offset-[-2px]">
                <div className={cn("relative flex items-end justify-center bg-gradient-to-b from-surface-raised to-bg px-3 pb-[22%]",
                  c.aspectRatio === "9:16" ? "aspect-[9/16] max-h-[300px] w-full" : c.aspectRatio === "1:1" ? "aspect-square" : "aspect-video")}>
                  {c.previewUrl && <Preview url={c.previewUrl} />}
                  {!c.previewUrl && <p aria-hidden className="text-center font-caption text-lg font-extrabold uppercase leading-tight text-white [text-shadow:0_2px_0_#000,0_0_6px_#000]">
                    {firstLines[c.id]}
                  </p>}
                  <ScorePill score={c.score} className="absolute left-2 top-2" />
                  <span className="absolute right-2 top-2 rounded-pill bg-black/60 px-2 py-0.5 text-xs text-white">{formatDuration(c.endMs - c.startMs)}</span>
                </div>
                <div className="p-3 pr-10">
                  <h3 className="line-clamp-2 font-semibold">{c.title}</h3>
                  <p className="mt-1 text-xs text-text-subtle">#{c.rank} · {formatDuration(c.startMs)}–{formatDuration(c.endMs)}</p>
                </div>
              </Link>
              <label className="absolute bottom-3 right-3 flex size-8 cursor-pointer items-center justify-center">
                <input type="checkbox" checked={on} onChange={() => toggle(c.id)} className="size-4 accent-[var(--color-accent)]" />
                <span className="sr-only">Pilih klip: {c.title}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </>
  );
}
