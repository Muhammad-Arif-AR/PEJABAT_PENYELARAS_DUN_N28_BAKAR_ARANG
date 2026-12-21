// Caption timing set by hand in the editor (S08): a word's caption start/end in source ms.
// Only the caption moves; the cut is still made from the transcript times (lib/cuts.ts retime).
import type { Word } from "./data/types.ts";

export type Timing = Record<string, [number, number]>;
export const MIN_WORD_MS = 50;
export const MAX_SHIFT_MS = 3_000;
const MAX_ENTRIES = 500;

// Keeps words in order: a caption may start no earlier than the previous word starts and
// end no later than the next word ends, within the clip. Unchanged entries are dropped.
export function checkTiming(words: Word[], v: unknown, from: number, to: number): { ok: true; timing: Timing } | { ok: false; error: string } {
  if (v === undefined || v === null) return { ok: true, timing: {} };
  if (typeof v !== "object" || Array.isArray(v)) return { ok: false, error: "Masa kapsyen tidak sah." };
  const entries = Object.entries(v as Record<string, unknown>);
  if (entries.length > MAX_ENTRIES) return { ok: false, error: "Terlalu banyak perubahan masa kapsyen." };
  const pos = new Map(words.map((w, k) => [w.i, k]));
  const lo = words[pos.get(from) ?? -1]?.s, hi = words[pos.get(to) ?? -1]?.e;
  if (lo === undefined || hi === undefined) return { ok: false, error: "Masa kapsyen tidak sah." };
  const timing: Timing = {};
  for (const [key, val] of entries) {
    const i = Number(key);
    if (!Number.isInteger(i) || i < from || i > to) continue;
    const k = pos.get(i);
    if (k === undefined) continue;
    if (!Array.isArray(val) || val.length !== 2 || !val.every((n) => Number.isInteger(n))) return { ok: false, error: "Masa kapsyen tidak sah." };
    const [s, e] = val as [number, number];
    const w = words[k];
    if (s === w.s && e === w.e) continue;
    const min = Math.max(lo, words[k - 1] && words[k - 1].i >= from ? words[k - 1].s : lo, w.s - MAX_SHIFT_MS);
    const max = Math.min(hi, words[k + 1] && words[k + 1].i <= to ? words[k + 1].e : hi, w.e + MAX_SHIFT_MS);
    if (e - s < MIN_WORD_MS) return { ok: false, error: `Masa kapsyen untuk “${w.w}” terlalu pendek.` };
    if (s < min || e > max) return { ok: false, error: `Masa kapsyen untuk “${w.w}” melangkaui perkataan sebelah atau klip.` };
    timing[String(i)] = [s, e];
  }
  return { ok: true, timing };
}
