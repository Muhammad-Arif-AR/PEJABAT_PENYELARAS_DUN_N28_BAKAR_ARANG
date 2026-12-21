// Keyword highlight in burned-in captions. The user marks words in the editor (S08);
// "Sorot automatik" suggests numbers and words of the workspace's vocabulary terms
// (names, places, brands). The worker colours marked words (captions.py KEYWORD).
import type { Word } from "./data/types.ts";

export const MAX_HIGHLIGHT = 200;
const MIN_TERM_PART = 3;

const core = (s: string) => s.toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

export function autoKeywords(words: Word[], terms: string[], from: number, to: number, overrides: Record<string, string> = {}): number[] {
  const parts = new Set(terms.flatMap((t) => t.split(/\s+/).map(core)).filter((p) => p.length >= MIN_TERM_PART));
  const out: number[] = [];
  for (const w of words) {
    if (w.i < from || w.i > to) continue;
    const c = core(overrides[String(w.i)] ?? w.w);
    if (/\p{N}/u.test(c) || parts.has(c)) out.push(w.i);
  }
  return out;
}

// Server check: integers inside the clip, no repeats, sorted, capped.
export function checkHighlight(v: unknown, from: number, to: number): number[] | null {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v) || !v.every((i) => Number.isInteger(i))) return null;
  const inside = [...new Set(v as number[])].filter((i) => i >= from && i <= to).sort((a, b) => a - b);
  return inside.length > MAX_HIGHLIGHT ? null : inside;
}
