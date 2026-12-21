// Caption looks, burned in by the worker. Keep names in step with worker/klip_worker/captions.py PRESETS.
export const CAPTION_PRESETS = [
  { id: "kunyit", name: "Kunyit", about: "Tebal, perkataan yang disebut berwarna kuning." },
  { id: "kotak", name: "Kotak", about: "Teks di atas kotak gelap, jelas pada latar yang sibuk." },
  { id: "bersih", name: "Bersih", about: "Teks putih biasa, baris lebih panjang. Sesuai untuk ucapan dan taklimat." },
  { id: "besar", name: "Besar", about: "Satu perkataan besar pada satu masa." },
] as const;

export type CaptionPreset = (typeof CAPTION_PRESETS)[number]["id"];
export const DEFAULT_PRESET: CaptionPreset = "kunyit";

export function isPreset(v: unknown): v is CaptionPreset {
  return CAPTION_PRESETS.some((p) => p.id === v);
}
