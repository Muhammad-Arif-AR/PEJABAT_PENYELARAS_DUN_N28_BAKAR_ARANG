// Caption spelling, the workspace's "Ejaan: Baku / Ikut sebutan" setting.
// Mirror of worker/klip_worker/spelling.py: keep both lists the same, so the SRT from the web
// app and the captions burned in by the worker agree. Only caption text changes, never the transcript.
import type { Word } from "./data/types.ts";

export type Spelling = "baku" | "sebutan";

const ABBREVIATIONS = new Map(Object.entries({
  yg: "yang", dgn: "dengan", utk: "untuk", tdk: "tidak", sbb: "sebab",
  dlm: "dalam", pd: "pada", kpd: "kepada", drpd: "daripada", mcm: "macam",
}));

const BAKU = new Map(Object.entries({
  tak: "tidak", takde: "tiada", tiade: "tiada", nak: "hendak", dah: "sudah",
  camne: "macam mana", macamne: "macam mana", kenape: "kenapa", ape: "apa",
  sape: "siapa", mane: "mana", tu: "itu", ni: "ini",
  takpe: "tidak apa", xde: "tiada",
}));

const SPLIT = /^([^\p{L}\p{N}_]*)(.*?)([^\p{L}\p{N}_]*)$/su;

export function captionWord(w: string, mode: Spelling): string {
  const [, lead, core, trail] = SPLIT.exec(w)!;
  const key = core.toLowerCase();
  let next = ABBREVIATIONS.get(key);
  if (next === undefined && mode === "baku") next = BAKU.get(key);
  if (next === undefined) return w;
  if (core[0] && core[0] !== core[0].toLowerCase()) next = next[0].toUpperCase() + next.slice(1);
  return `${lead}${next}${trail}`;
}

// Spelling for every word, then the user's own fixes from the editor, which always win.
export function spellWords<T extends Pick<Word, "i" | "w">>(words: T[], mode: Spelling, overrides: Record<string, string> = {}): T[] {
  return words.map((w) => ({ ...w, w: overrides[String(w.i)] || captionWord(w.w, mode) }));
}
