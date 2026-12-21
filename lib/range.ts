// "Proses sebahagian sahaja": an optional time range of the source video, in whole or decimal
// minutes. Only the range is transcribed and clipped, and credits are charged for its length.
// The worker applies the same clamp (pipeline.process_range).
export type Range = { startMs: number; endMs: number };

const MIN_RANGE_MS = 60_000;

export function checkRange(durationMs: number, fromMin: string, toMin: string): { ok: true; range: Range | null } | { ok: false; error: string } {
  const a = fromMin.trim(), b = toMin.trim();
  if (!a && !b) return { ok: true, range: null };
  const start = a ? Number(a) * 60_000 : 0;
  const end = b ? Number(b) * 60_000 : durationMs;
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0) return { ok: false, error: "Julat masa tidak sah." };
  if (end > durationMs + 1000) return { ok: false, error: "Julat masa melebihi tempoh video." };
  if (end - start < MIN_RANGE_MS) return { ok: false, error: "Julat masa mesti sekurang-kurangnya 1 minit." };
  return { ok: true, range: { startMs: Math.round(start), endMs: Math.round(Math.min(end, durationMs)) } };
}

export function billableMs(durationMs: number, range: Range | null | undefined): number {
  return range ? range.endMs - range.startMs : durationMs;
}
