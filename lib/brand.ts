// Brand template (S10 "Templat jenama"): the spoken-word colour and a logo burned into MP4
// exports by the worker (captions.ass_colour, media.render_clip logo=). One per workspace.
export type LogoPosition = "tl" | "tr" | "bl" | "br";
export const LOGO_POSITIONS: Array<[LogoPosition, string]> = [["tl", "Atas kiri"], ["tr", "Atas kanan"], ["bl", "Bawah kiri"], ["br", "Bawah kanan"]];
// Caption fonts, all SIL OFL, in worker/fonts and public/fonts. Keep in step with captions.py FONTS.
export type FontId = "montserrat" | "poppins" | "anton" | "nunito";
export const FONTS: Array<[FontId, string, string]> = [
  ["montserrat", "Montserrat", "Montserrat (lalai)"], ["poppins", "Poppins", "Poppins"], ["anton", "Anton", "Anton (padat)"], ["nunito", "Nunito", "Nunito (bulat)"],
];
export const DEFAULT_FONT: FontId = "montserrat";
export const isFont = (v: unknown): v is FontId => FONTS.some(([k]) => k === v);
export const DEFAULT_HIGHLIGHT = "#ffd60a"; // kunyit, the same as captions.py HIGHLIGHT
export const MAX_LOGO_BYTES = 200 * 1024;

export interface Brand {
  highlight: string; font: FontId; logoUrl: string | null; logoPosition: LogoPosition;
  introUrl: string | null; outroUrl: string | null;
}

// Intro and outro clips: uploaded straight to R2, then joined to each MP4 export by the worker
// (media.add_bumpers), which uses only the first BUMPER_MAX_SEC seconds.
export type BumperKind = "intro" | "outro";
export const BUMPER_MAX_SEC = 10;
export const MAX_BUMPER_BYTES = 50 * 1024 * 1024;
export const BUMPER_TYPES: Record<string, string> = { "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm" };
export const isBumperKind = (v: unknown): v is BumperKind => v === "intro" || v === "outro";

// ws/<id>/brand/<kind>-<uuid>.<ext>, exactly as the upload route makes it, and nothing else.
export function isBumperKey(key: unknown, workspaceId: string, kind: BumperKind): key is string {
  if (typeof key !== "string") return false;
  const prefix = `ws/${workspaceId}/brand/${kind}-`;
  if (!key.startsWith(prefix)) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|mov|webm)$/.test(key.slice(prefix.length));
}

export const isHex = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
export const isLogoPosition = (v: unknown): v is LogoPosition => LOGO_POSITIONS.some(([k]) => k === v);

// The file's own first bytes decide its type, never its name or the browser's claim.
export function sniffLogo(bytes: Uint8Array): "image/png" | "image/jpeg" | null {
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length >= 8 && png.every((b, i) => bytes[i] === b)) return "image/png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  return null;
}

export type BrandInput = { highlight: string; font: FontId; logoPosition: LogoPosition; logo: { bytes: Uint8Array; type: "image/png" | "image/jpeg" } | "remove" | null };

export function checkBrand(form: { highlight: unknown; font: unknown; logoPosition: unknown; removeLogo: boolean; logo: Uint8Array | null }):
  { ok: true; input: BrandInput } | { ok: false; error: string } {
  if (!isHex(form.highlight)) return { ok: false, error: "Warna tidak sah. Gunakan format #RRGGBB." };
  if (!isFont(form.font)) return { ok: false, error: "Fon tidak sah." };
  if (!isLogoPosition(form.logoPosition)) return { ok: false, error: "Kedudukan logo tidak sah." };
  let logo: BrandInput["logo"] = form.removeLogo ? "remove" : null;
  if (!form.removeLogo && form.logo && form.logo.length) {
    if (form.logo.length > MAX_LOGO_BYTES) return { ok: false, error: "Logo terlalu besar. Hadnya 200 KB." };
    const type = sniffLogo(form.logo);
    if (!type) return { ok: false, error: "Logo mesti fail PNG atau JPEG." };
    logo = { bytes: form.logo, type };
  }
  return { ok: true, input: { highlight: form.highlight.toLowerCase(), font: form.font, logoPosition: form.logoPosition, logo } };
}
