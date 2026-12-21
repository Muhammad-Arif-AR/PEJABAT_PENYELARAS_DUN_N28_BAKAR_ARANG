// Per-scene framing (S08 "Bingkai"). The clip starts with the base framing (follow the speaker,
// or edits.crop_x); each scene takes over from its first word until the next scene.
// x: 0 = left edge .. 1 = right edge; null = follow the speaker. Worker: pipeline.crop_x.
export type Scene = { from: number; x: number | null };
export const MAX_SCENES = 20;

export function checkScenes(v: unknown, startIndex: number, endIndex: number): { ok: true; scenes: Scene[] } | { ok: false; error: string } {
  if (v === undefined || v === null) return { ok: true, scenes: [] };
  if (!Array.isArray(v)) return { ok: false, error: "Senarai babak tidak sah." };
  const seen = new Map<number, Scene>();
  for (const raw of v) {
    if (!raw || typeof raw !== "object") return { ok: false, error: "Senarai babak tidak sah." };
    const { from, x } = raw as { from?: unknown; x?: unknown };
    if (!Number.isInteger(from)) return { ok: false, error: "Senarai babak tidak sah." };
    if (x !== null && !(typeof x === "number" && Number.isFinite(x) && x >= 0 && x <= 1)) return { ok: false, error: "Kedudukan bingkai babak tidak sah." };
    const i = from as number;
    if (i <= startIndex || i > endIndex) continue; // the first word is the clip's own framing
    seen.set(i, { from: i, x: x === null ? null : Math.round((x as number) * 1000) / 1000 });
  }
  if (seen.size > MAX_SCENES) return { ok: false, error: `Paling banyak ${MAX_SCENES} babak bagi setiap klip.` };
  return { ok: true, scenes: [...seen.values()].sort((a, b) => a.from - b.from) };
}
