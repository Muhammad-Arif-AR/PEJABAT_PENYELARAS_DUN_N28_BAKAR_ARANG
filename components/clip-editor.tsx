"use client";
import { useActionState, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import type { AspectRatio, Word } from "@/lib/data/types";
import { saveClipAction } from "@/app/settings-actions";
import { formatDuration } from "@/lib/credits";
import { Button, Panel } from "@/components/ui";
import { cn } from "@/lib/cn";
import { CAPTION_PRESETS } from "@/lib/caption-presets";
import { keepSegments, toRanges } from "@/lib/cuts";
import { autoKeywords } from "@/lib/highlight";
import { checkTiming, type Timing } from "@/lib/timing";
import { MAX_SCENES, type Scene } from "@/lib/scenes";

// S08, first version: trim on word boundaries and fix caption words.
// Words outside the clip are shown dimmed so the cut can be widened.
// Share of a 16:9 frame that a crop of each aspect ratio keeps.
const WINDOW: Partial<Record<AspectRatio, number>> = { "9:16": (9 / 16) / (16 / 9), "1:1": 9 / 16 };

export function ClipEditor({ projectId, clipId, words, start, end, overrides: initial, aspect, cropX: initialCrop, preset: initialPreset, deleted: initialDeleted, highlight: initialKeys, timing: initialTiming, scenes: initialScenes, terms }: {
  projectId: string; clipId: string; words: Word[]; start: number; end: number; overrides: Record<string, string>;
  aspect: AspectRatio; cropX: number | null; preset: string; deleted: Array<[number, number]>;
  highlight: number[]; timing: Timing; scenes: Scene[]; terms: string[];
}) {
  const startDeleted = useMemo(() => initialDeleted.flatMap(([x, y]) => Array.from({ length: y - x + 1 }, (_, k) => x + k)), [initialDeleted]);
  const [gone, setGone] = useState<Set<number>>(() => new Set(startDeleted));
  const [preset, setPreset] = useState(initialPreset);
  const [keys, setKeys] = useState<Set<number>>(() => new Set(initialKeys));
  const [timing, setTiming] = useState<Timing>(initialTiming);
  const [rev, setRev] = useState(0); // remounts the time inputs after a reset
  const [scenes, setScenes] = useState<Scene[]>(initialScenes);
  const [crop, setCrop] = useState<number | null>(initialCrop);
  const [a, setA] = useState(start);
  const [b, setB] = useState(end);
  const [overrides, setOverrides] = useState<Record<string, string>>(initial);
  const [sel, setSel] = useState<number | null>(null);
  const [state, save, saving] = useActionState(saveClipAction, {});
  const byIndex = useMemo(() => new Map(words.map((w) => [w.i, w])), [words]);
  const ranges = toRanges(gone);
  const keep = keepSegments(words, byIndex.get(a)?.s ?? 0, byIndex.get(b)?.e ?? 0, ranges.filter(([x, y]) => x >= a && y <= b));
  const len = keep.reduce((n, [x, y]) => n + y - x, 0);
  const selected = sel === null ? null : byIndex.get(sel) ?? null;
  const dirty = a !== start || b !== end || crop !== initialCrop || preset !== initialPreset
    || JSON.stringify(ranges) !== JSON.stringify(toRanges(startDeleted)) || JSON.stringify(overrides) !== JSON.stringify(initial)
    || JSON.stringify([...keys].sort((x, y) => x - y)) !== JSON.stringify([...initialKeys].sort((x, y) => x - y))
    || JSON.stringify(timing) !== JSON.stringify(initialTiming)
    || JSON.stringify(scenes) !== JSON.stringify(initialScenes);
  const liveScenes = scenes.filter((x) => x.from > a && x.from <= b);
  const setScene = (from: number, x: number | null) => setScenes((all) => all.map((sc) => (sc.from === from ? { ...sc, x } : sc)));
  const inClipTiming = Object.fromEntries(Object.entries(timing).filter(([k]) => Number(k) >= a && Number(k) <= b));
  const timingCheck = checkTiming(words, inClipTiming, a, b);
  const base = byIndex.get(a)?.s ?? 0;
  const secs = (ms: number) => Math.round((ms - base) / 10) / 100;
  function setTime(w: Word, which: 0 | 1, v: string) {
    const n = Number(v);
    if (v === "" || !Number.isFinite(n)) return;
    const cur = timing[String(w.i)] ?? [w.s, w.e];
    const next: [number, number] = [...cur];
    next[which] = Math.round(n * 1000) + base;
    setTiming((t) => ({ ...t, [String(w.i)]: next }));
  }
  const toggle = (set: (f: (s: Set<number>) => Set<number>) => void, i: number) =>
    set((g) => { const n = new Set(g); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const win = WINDOW[aspect];

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <Panel>
        <p className="mb-3 text-text-muted">Pilih perkataan untuk betulkan kapsyen, buang perkataan, atau tetapkan mula / tamat klip. Perkataan pudar berada di luar klip; perkataan berpalang dipotong keluar.</p>
        <div role="group" aria-label="Transkrip" className="text-base leading-9">
          {words.map((w) => {
            const inside = w.i >= a && w.i <= b;
            const text = overrides[String(w.i)] ?? w.w;
            return (
              <button key={w.i} type="button" onClick={() => setSel(w.i)} aria-pressed={sel === w.i}
                className={cn("mr-1 rounded-sm px-0.5 hover:bg-surface-raised",
                  !inside && "text-text-muted",
                  sel === w.i && "bg-accent/20 outline outline-1 outline-accent",
                  overrides[String(w.i)] && "text-accent",
                  keys.has(w.i) && inside && "font-bold text-word-key",
                  gone.has(w.i) && "text-word-deleted line-through",
                  w.conf < 0.7 && "underline decoration-word-unsure decoration-dotted decoration-2 underline-offset-4",
                  (w.i === a) && "border-l-2 border-success pl-1", (w.i === b) && "border-r-2 border-danger pr-1")}
                title={gone.has(w.i) ? "Dibuang" : keys.has(w.i) && inside ? "Disorot" : w.conf < 0.7 ? "Semak perkataan ini" : undefined}>
                {text}
                {w.i === a && <span className="sr-only"> (mula klip)</span>}
                {w.i === b && <span className="sr-only"> (tamat klip)</span>}
              </button>
            );
          })}
        </div>
      </Panel>

      <div className="grid content-start gap-4">
        <Panel className="grid gap-3">
          <p>Panjang klip: <span className="font-semibold tabular-nums">{formatDuration(Math.max(0, len))}</span></p>
          {selected ? (
            <>
              <label htmlFor="word" className="text-xs font-medium text-text-muted">Kapsyen untuk “{selected.w}”</label>
              <input id="word" value={overrides[String(selected.i)] ?? selected.w} maxLength={40}
                onChange={(e) => setOverrides((o) => ({ ...o, [String(selected.i)]: e.target.value }))}
                className="h-10 rounded-md border border-border-input bg-bg px-3" />
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="secondary" size="sm" disabled={selected.i > b} onClick={() => setA(selected.i)}>Mula di sini</Button>
                <Button type="button" variant="secondary" size="sm" disabled={selected.i < a} onClick={() => setB(selected.i)}>Tamat di sini</Button>
                <Button type="button" variant="secondary" size="sm" disabled={selected.i < a || selected.i > b}
                  onClick={() => toggle(setGone, selected.i)}>
                  {gone.has(selected.i) ? "Kembalikan" : "Buang perkataan"}
                </Button>
                <Button type="button" variant="secondary" size="sm" disabled={selected.i < a || selected.i > b} aria-pressed={keys.has(selected.i)}
                  onClick={() => toggle(setKeys, selected.i)}>
                  {keys.has(selected.i) ? "Buang sorotan" : "Sorot"}
                </Button>
              </div>
              {selected.i >= a && selected.i <= b && (
                <fieldset className="grid gap-2">
                  <legend className="text-xs font-medium text-text-muted">Masa kapsyen (saat dari mula klip)</legend>
                  <div className="flex flex-wrap items-end gap-2">
                    {(["Mula", "Tamat"] as const).map((label, which) => (
                      <label key={label} className="grid gap-1 text-xs text-text-muted">
                        {label}
                        <input key={`${selected.i}-${which}-${a}-${rev}`} type="number" step={0.05} min={0} inputMode="decimal"
                          className="h-9 w-24 rounded-md border border-border-input bg-bg px-2 text-sm text-text tabular-nums"
                          defaultValue={secs((timing[String(selected.i)] ?? [selected.s, selected.e])[which])}
                          onChange={(e) => setTime(selected, which as 0 | 1, e.target.value)} />
                      </label>
                    ))}
                    {timing[String(selected.i)] && (
                      <Button type="button" variant="ghost" size="sm" onClick={() => { setTiming((t) => { const n = { ...t }; delete n[String(selected.i)]; return n; }); setRev((r) => r + 1); }}>Masa asal</Button>
                    )}
                  </div>
                </fieldset>
              )}
              <div className="flex flex-wrap gap-2">
                {overrides[String(selected.i)] !== undefined && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => setOverrides((o) => { const n = { ...o }; delete n[String(selected.i)]; return n; })}>Ejaan asal</Button>
                )}
              </div>
            </>
          ) : <p className="text-text-muted">Tiada perkataan dipilih.</p>}
        </Panel>
        <Panel>
          <fieldset className="grid gap-2">
            <legend className="mb-1 font-semibold">Gaya kapsyen</legend>
            {CAPTION_PRESETS.map((p) => (
              <label key={p.id} className="flex items-start gap-2">
                <input type="radio" className="mt-1 accent-accent" name="preset" checked={preset === p.id} onChange={() => setPreset(p.id)} />
                <span><span className="font-semibold">{p.name}</span><span className="block text-xs text-text-muted">{p.about}</span></span>
              </label>
            ))}
          </fieldset>
          <div className="mt-4 grid gap-2 border-t border-border pt-4">
            <p className="font-semibold">Sorotan kata kunci</p>
            <p className="text-xs text-text-muted">Perkataan disorot dipaparkan dalam <span className="font-bold text-word-key">warna lain</span> pada kapsyen video.</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" size="sm"
                onClick={() => setKeys((k) => new Set([...k, ...autoKeywords(words, terms, a, b, overrides)]))}>Sorot nama &amp; nombor</Button>
              <Button type="button" variant="ghost" size="sm" disabled={keys.size === 0} onClick={() => setKeys(new Set())}>Buang semua sorotan</Button>
            </div>
            <p className="text-xs text-text-muted" aria-live="polite">{[...keys].filter((i) => i >= a && i <= b).length} perkataan disorot</p>
          </div>
        </Panel>
        {win && (
          <Panel className="grid gap-3">
            <fieldset className="grid gap-2">
              <legend className="mb-1 font-semibold">Bingkai</legend>
              <label className="flex items-center gap-2">
                <input type="radio" className="accent-accent" name="framing" checked={crop === null} onChange={() => setCrop(null)} />
                Ikut penceramah (automatik)
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" className="accent-accent" name="framing" checked={crop !== null} onChange={() => setCrop(crop ?? 0.5)} />
                Tetapkan sendiri
              </label>
            </fieldset>
            {crop !== null && (
              <>
                <label htmlFor="cropX" className="text-xs font-medium text-text-muted">Kedudukan potongan</label>
                <input id="cropX" type="range" className="accent-accent" min={0} max={100} step={1} value={Math.round(crop * 100)}
                  aria-valuetext={crop < 0.34 ? "kiri" : crop > 0.66 ? "kanan" : "tengah"}
                  onChange={(e) => setCrop(Number(e.target.value) / 100)} />
              </>
            )}
            <div aria-hidden className="relative aspect-video overflow-hidden rounded-sm bg-surface-raised">
              <div className="absolute inset-y-0 rounded-sm border-2 border-accent bg-accent/10"
                style={{ width: `${win * 100}%`, left: `${(crop ?? 0.5) * (1 - win) * 100}%` }} />
            </div>
            <p className="text-xs text-text-muted">
              {crop === null ? "Bingkai bergerak ke arah wajah yang bercakap. Pilih \"Tetapkan sendiri\" jika ia tersilap." : liveScenes.length ? "Bingkai kekal di kedudukan ini sehingga babak seterusnya." : "Bingkai kekal di kedudukan ini sepanjang klip."}
            </p>
            <div className="grid gap-2 border-t border-border pt-3">
              <p className="font-semibold">Babak</p>
              <p className="text-xs text-text-muted">Tetapan di atas untuk awal klip. Tambah babak jika bingkai perlu berubah, contohnya apabila orang lain bercakap.</p>
              <ol className="grid gap-3">
                {liveScenes.map((sc) => {
                  const w = byIndex.get(sc.from)!;
                  const at = `${formatDuration(w.s - base)}`;
                  return (
                    <li key={sc.from} className="grid gap-2 rounded-md bg-surface-raised p-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm">Dari {at} · “{overrides[String(w.i)] ?? w.w}”</span>
                        <Button type="button" variant="ghost" size="sm" aria-label={`Buang babak dari ${at}`}
                          onClick={() => setScenes((all) => all.filter((x) => x.from !== sc.from))}>Buang</Button>
                      </div>
                      <label className="grid gap-1 text-xs text-text-muted">
                        Bingkai babak dari {at}
                        <select value={sc.x === null ? "auto" : "manual"} onChange={(e) => setScene(sc.from, e.target.value === "auto" ? null : 0.5)}
                          className="h-9 rounded-md border border-border-input bg-bg px-2 text-sm text-text">
                          <option value="auto">Ikut penceramah</option>
                          <option value="manual">Tetapkan sendiri</option>
                        </select>
                      </label>
                      {sc.x !== null && (
                        <label className="grid gap-1 text-xs text-text-muted">
                          Kedudukan babak dari {at}
                          <input type="range" className="accent-accent" min={0} max={100} step={1} value={Math.round(sc.x * 100)}
                            aria-valuetext={sc.x < 0.34 ? "kiri" : sc.x > 0.66 ? "kanan" : "tengah"}
                            onChange={(e) => setScene(sc.from, Number(e.target.value) / 100)} />
                        </label>
                      )}
                    </li>
                  );
                })}
              </ol>
              {(() => {
                const can = !!selected && selected.i > a && selected.i <= b && !scenes.some((x) => x.from === selected.i) && liveScenes.length < MAX_SCENES;
                return (
                  <>
                    <Button type="button" variant="secondary" size="sm" disabled={!can}
                      aria-label={can && selected ? `Babak baharu dari “${overrides[String(selected.i)] ?? selected.w}”` : undefined}
                      onClick={() => selected && setScenes((all) => [...all, { from: selected.i, x: 0.5 }].sort((p, q) => p.from - q.from))}>
                      Tambah babak
                    </Button>
                    {!can && <p className="text-xs text-text-muted">Pilih perkataan dalam klip (selepas perkataan pertama) untuk mula babak baharu.</p>}
                  </>
                );
              })()}
            </div>
          </Panel>
        )}
        <form action={save} className="flex flex-wrap items-center gap-3">
          <input type="hidden" name="projectId" value={projectId} />
          <input type="hidden" name="clipId" value={clipId} />
          <input type="hidden" name="startIndex" value={a} />
          <input type="hidden" name="endIndex" value={b} />
          <input type="hidden" name="overrides" value={JSON.stringify(overrides)} />
          <input type="hidden" name="preset" value={preset} />
          <input type="hidden" name="deleted" value={JSON.stringify([...gone].filter((i) => i >= a && i <= b))} />
          <input type="hidden" name="scenes" value={JSON.stringify(liveScenes)} />
          <input type="hidden" name="timing" value={JSON.stringify(inClipTiming)} />
          <input type="hidden" name="highlight" value={JSON.stringify([...keys].filter((i) => i >= a && i <= b))} />
          <input type="hidden" name="cropX" value={crop === null ? "auto" : String(crop)} />
          <Button loading={saving} disabled={!dirty || !timingCheck.ok}>Simpan</Button>
          <Button type="button" variant="ghost" disabled={!dirty} onClick={() => { setA(start); setB(end); setOverrides(initial); setCrop(initialCrop); setPreset(initialPreset); setGone(new Set(startDeleted)); setKeys(new Set(initialKeys)); setTiming(initialTiming); setScenes(initialScenes); setRev((r) => r + 1); }}>
            <RotateCcw size={16} aria-hidden />Batal perubahan
          </Button>
        </form>
        {state.ok && <p role="status" className="text-success">{state.ok} Render baharu menggunakan suntingan ini.</p>}
        {!timingCheck.ok && <p role="alert" className="text-danger">{timingCheck.error}</p>}
        {state.error && <p role="alert" className="text-danger">{state.error}</p>}
      </div>
    </div>
  );
}
