// Languages captions can be translated into at export (the worker's translate.py).
// Keep in step with worker/klip_worker/translate.py LANGUAGES and the exports check in
// supabase/migrations/20261210000008_caption_language.sql (lib/languages.test.ts checks both).
export const CAPTION_LANGUAGES = [
  ["en", "English"], ["ms", "Bahasa Melayu"], ["zh", "中文 (Cina)"], ["ta", "தமிழ் (Tamil)"],
  ["id", "Bahasa Indonesia"], ["ar", "العربية (Arab)"], ["ja", "日本語 (Jepun)"], ["ko", "한국어 (Korea)"],
  ["th", "ไทย (Thai)"], ["vi", "Tiếng Việt (Vietnam)"], ["tl", "Filipino"], ["hi", "हिन्दी (Hindi)"],
  ["bn", "বাংলা (Benggali)"], ["fr", "Français (Perancis)"], ["de", "Deutsch (Jerman)"], ["es", "Español (Sepanyol)"],
  ["pt", "Português (Portugis)"], ["ru", "Русский (Rusia)"], ["tr", "Türkçe (Turki)"], ["it", "Italiano (Itali)"],
  ["nl", "Nederlands (Belanda)"],
] as const;

export type CaptionLanguage = (typeof CAPTION_LANGUAGES)[number][0];
export const CAPTION_LANGUAGE_CODES = CAPTION_LANGUAGES.map(([c]) => c) as unknown as [CaptionLanguage, ...CaptionLanguage[]];

export function isCaptionLanguage(v: unknown): v is CaptionLanguage {
  return typeof v === "string" && (CAPTION_LANGUAGE_CODES as readonly string[]).includes(v);
}
