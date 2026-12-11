// Genre hint for clip picking. Keys mirror GENRES in worker/klip_worker/pick.py, which turns
// each into a line of guidance for the model. "auto" adds nothing.
export const GENRES = [
  ["auto", "Biar AI tentukan"],
  ["ceramah", "Ceramah / ucapan"],
  ["podcast", "Podcast / temu bual"],
  ["tutorial", "Tutorial / pendidikan"],
  ["berita", "Berita / taklimat"],
  ["vlog", "Vlog / harian"],
] as const;

export type Genre = (typeof GENRES)[number][0];

export function toGenre(v: unknown): Genre {
  return GENRES.some(([k]) => k === v) ? (v as Genre) : "auto";
}
