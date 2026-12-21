import type { Clip, Word } from "./data/types.ts";
import { captionLines } from "./captions.ts";
import { spellWords, type Spelling } from "./spelling.ts";
// Public share links (S13). A slug is 12 random base62 characters (~71 bits), so links
// cannot be guessed; turning sharing off clears it and the old link stops working.
const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
export const SLUG_LEN = 12;

export function newShareSlug(): string {
  const out: string[] = [];
  while (out.length < SLUG_LEN) {
    for (const b of crypto.getRandomValues(new Uint8Array(SLUG_LEN * 2))) {
      if (b < 248 && out.length < SLUG_LEN) out.push(ALPHABET[b % 62]); // 248 = 4*62: no modulo bias
    }
  }
  return out.join("");
}

export function isShareSlug(s: string): boolean {
  return new RegExp(`^[0-9A-Za-z]{${SLUG_LEN}}$`).test(s);
}

// The first caption line of a clip as viewers will read it: the workspace's spelling, the
// editor's fixes, and no words that were cut out.
export function sharedFirstLine(
  words: Word[], clip: Pick<Clip, "startMs" | "endMs" | "captionOverrides" | "deleted">, spelling: Spelling,
): string {
  const gone = new Set<number>();
  for (const [a, b] of clip.deleted ?? []) for (let i = a; i <= b; i++) gone.add(i);
  const kept = spellWords(words, spelling, clip.captionOverrides).filter((w) => !gone.has(w.i));
  return captionLines(kept, clip.startMs, clip.endMs)[0]?.text ?? "";
}
