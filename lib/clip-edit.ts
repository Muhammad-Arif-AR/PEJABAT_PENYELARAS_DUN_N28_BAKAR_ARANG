// Rules for the clip editor (S08), checked on the server before anything is saved.
import type { ClipEdit, Word } from "./data/types.ts";
import { DEFAULT_PRESET, isPreset } from "./caption-presets.ts";
import { keepSegments, toRanges } from "./cuts.ts";
import { checkHighlight } from "./highlight.ts";
import { checkTiming } from "./timing.ts";
import { checkScenes } from "./scenes.ts";

export const MIN_CLIP_MS = 5_000;
export const MAX_CLIP_MS = 180_000;
const MAX_WORD = 40;

export type EditResult = { ok: true; edit: ClipEdit; corrections: Array<{ i: number; wrong: string; corrected: string }> } | { ok: false; error: string };

// The clip is cut on word boundaries: start at a word's start, end at a word's end.
// Overrides are single caption words for words inside the clip; an empty or unchanged
// override is dropped.
// cropX: where the vertical crop sits, 0 = left edge .. 1 = right edge; "auto" or empty = follow the speaker.
export function checkClipEdit(words: Word[], input: { startIndex: number; endIndex: number; overrides: Record<string, string>; cropX?: unknown; preset?: unknown; deleted?: unknown; highlight?: unknown; timing?: unknown; scenes?: unknown }): EditResult {
  const a = words[input.startIndex], b = words[input.endIndex];
  if (!a || !b || input.endIndex < input.startIndex) return { ok: false, error: "Pilih perkataan mula dan tamat yang sah." };
  const len = b.e - a.s;
  if (len < MIN_CLIP_MS) return { ok: false, error: "Klip mesti sekurang-kurangnya 5 saat." };
  if (len > MAX_CLIP_MS) return { ok: false, error: "Klip tidak boleh melebihi 3 minit." };
  let cropX: number | null = null;
  if (input.cropX !== undefined && input.cropX !== null && input.cropX !== "" && input.cropX !== "auto") {
    const n = typeof input.cropX === "number" ? input.cropX : Number(input.cropX);
    if (!Number.isFinite(n) || n < 0 || n > 1) return { ok: false, error: "Kedudukan potongan tidak sah." };
    cropX = Math.round(n * 1000) / 1000;
  }
  const preset = input.preset === undefined || input.preset === null || input.preset === "" ? DEFAULT_PRESET : input.preset;
  if (!isPreset(preset)) return { ok: false, error: "Gaya kapsyen tidak dikenali." };
  if (input.deleted !== undefined && !(Array.isArray(input.deleted) && input.deleted.every((i) => Number.isInteger(i)))) {
    return { ok: false, error: "Senarai perkataan dibuang tidak sah." };
  }
  const deleted = toRanges(((input.deleted as number[] | undefined) ?? []).filter((i) => i >= input.startIndex && i <= input.endIndex));
  const kept = keepSegments(words, a.s, b.e, deleted).reduce((n, [x, y]) => n + y - x, 0);
  if (kept < MIN_CLIP_MS) return { ok: false, error: "Selepas perkataan dibuang, klip mesti masih sekurang-kurangnya 5 saat." };
  const highlight = checkHighlight(input.highlight, input.startIndex, input.endIndex);
  if (!highlight) return { ok: false, error: "Senarai perkataan disorot tidak sah." };
  const timing = checkTiming(words, input.timing, input.startIndex, input.endIndex);
  if (!timing.ok) return { ok: false, error: timing.error };
  const scenes = checkScenes(input.scenes, input.startIndex, input.endIndex);
  if (!scenes.ok) return { ok: false, error: scenes.error };
  const overrides: Record<string, string> = {};
  const corrections: Array<{ i: number; wrong: string; corrected: string }> = [];
  for (const [k, raw] of Object.entries(input.overrides)) {
    const i = Number(k);
    if (!Number.isInteger(i) || i < input.startIndex || i > input.endIndex) continue;
    const v = raw.replace(/\s+/g, " ").trim();
    if (!v || v === words[i].w) continue;
    if (v.length > MAX_WORD) return { ok: false, error: `Perkataan terlalu panjang: "${v.slice(0, 20)}…"` };
    overrides[String(i)] = v;
    corrections.push({ i, wrong: words[i].w, corrected: v });
  }
  return { ok: true, edit: { startMs: a.s, endMs: b.e, captionOverrides: overrides, cropX, preset, deleted, highlight, timing: timing.timing, scenes: scenes.scenes }, corrections };
}

export function withOverrides(words: Word[], overrides: Record<string, string> | undefined): Word[] {
  if (!overrides || !Object.keys(overrides).length) return words;
  return words.map((w) => (overrides[String(w.i)] ? { ...w, w: overrides[String(w.i)] } : w));
}
