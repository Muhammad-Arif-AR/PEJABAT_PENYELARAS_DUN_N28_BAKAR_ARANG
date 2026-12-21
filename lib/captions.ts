import type { Word } from "./data/types.ts";

export interface CaptionLine { start: number; end: number; text: string }

// Group a clip's words into short caption lines, timed from the clip's start.
export function captionLines(words: Word[], clipStart: number, clipEnd: number, maxWords = 5, maxMs = 1800): CaptionLine[] {
  const inClip = words.filter((w) => w.s >= clipStart && w.e <= clipEnd);
  const lines: CaptionLine[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (!cur.length) return;
    lines.push({ start: cur[0].s - clipStart, end: cur[cur.length - 1].e - clipStart, text: cur.map((w) => w.w).join(" ") });
    cur = [];
  };
  for (const w of inClip) {
    if (cur.length && (cur.length >= maxWords || w.e - cur[0].s > maxMs)) flush();
    cur.push(w);
    if (/[.!?]$/.test(w.w)) flush();
  }
  flush();
  return lines;
}

function srtTime(ms: number): string {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const r = Math.floor(ms % 1000);
  const p = (n: number, l = 2) => String(n).padStart(l, "0");
  return `${p(h)}:${p(m)}:${p(s)},${p(r, 3)}`;
}

export function toSrt(lines: CaptionLine[]): string {
  return lines.map((l, i) => `${i + 1}\n${srtTime(l.start)} --> ${srtTime(l.end)}\n${l.text}\n`).join("\n");
}
