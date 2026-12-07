"use client";
import { useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { Download, X } from "lucide-react";
import type { Clip } from "@/lib/data";
import { formatDuration } from "@/lib/credits";
import { Button, ScorePill, buttonClass } from "@/components/ui";
import { cn } from "@/lib/cn";

export function ClipGallery({ projectId, clips, firstLines }: { projectId: string; clips: Clip[]; firstLines: Record<string, string> }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<"score" | "time">("score");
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
                Kapsyen SRT boleh dimuat turun sekarang. Video MP4 akan tersedia setelah enjin render disambung.
              </Dialog.Description>
              <ul className="mt-4 grid gap-2">
                {chosen.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 rounded-md border border-border p-3">
                    <span className="min-w-0 truncate">{c.title}</span>
                    <span className="flex shrink-0 gap-2">
                      <a href={`/api/klip/${projectId}/${c.id}/srt`} download className={buttonClass("secondary", "sm")}>SRT</a>
                      <button disabled className={buttonClass("secondary", "sm")} title="Belum tersedia dalam mod demo">MP4</button>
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
                  <p aria-hidden className="text-center font-caption text-lg font-extrabold uppercase leading-tight text-white [text-shadow:0_2px_0_#000,0_0_6px_#000]">
                    {firstLines[c.id]}
                  </p>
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
