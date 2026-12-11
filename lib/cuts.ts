// Words deleted in the editor are cut out of the clip. Mirror of worker/klip_worker/cuts.py:
// a cut runs from the first deleted word's start to the next kept word's start.
import type { Word } from "./data/types.ts";

export type WordRange = [number, number];

export function toRanges(indices: Iterable<number>): WordRange[] {
  const sorted = [...new Set(indices)].sort((a, b) => a - b);
  const out: WordRange[] = [];
  for (const i of sorted) {
    const last = out[out.length - 1];
    if (last && i === last[1] + 1) last[1] = i;
    else out.push([i, i]);
  }
  return out;
}

export function keepSegments(words: Word[], startMs: number, endMs: number, deleted: WordRange[]): Array<[number, number]> {
  const inside = words.filter((w) => w.s >= startMs && w.e <= endMs);
  const gone = new Set<number>();
  for (const [a, b] of deleted) for (let i = a; i <= b; i++) gone.add(i);
  const cuts: Array<[number, number]> = [];
  for (let k = 0; k < inside.length; ) {
    if (!gone.has(inside[k].i)) { k++; continue; }
    let j = k;
    while (j < inside.length && gone.has(inside[j].i)) j++;
    cuts.push([k === 0 ? startMs : inside[k].s, j < inside.length ? inside[j].s : endMs]);
    k = j;
  }
  const keep: Array<[number, number]> = [];
  let t = startMs;
  for (const [a, b] of cuts) {
    if (a > t) keep.push([t, a]);
    t = Math.max(t, b);
  }
  if (endMs > t) keep.push([t, endMs]);
  return keep;
}

// Kept words on the shortened clip's timeline (0 = clip start). A word is kept by its
// transcript times; caption times set in the editor (timing: index -> [startMs, endMs]) then
// replace them, held inside the word's own kept segment.
export function retime(words: Word[], keep: Array<[number, number]>, timing: Record<string, [number, number]> = {}): Word[] {
  const out: Word[] = [];
  let offset = 0;
  for (const [a, b] of keep) {
    for (const w of words) {
      if (w.s < a || w.e > b) continue;
      let s = w.s, e = w.e;
      const t = timing[String(w.i)];
      if (Array.isArray(t) && t.length === 2) {
        const ts = Math.max(a, Math.trunc(t[0])), te = Math.min(b, Math.trunc(t[1]));
        if (te > ts) { s = ts; e = te; }
      }
      out.push({ ...w, s: s - a + offset, e: e - a + offset });
    }
    offset += b - a;
  }
  return out;
}
