import { test } from "node:test";
import assert from "node:assert/strict";
import { checkClipEdit, withOverrides } from "./clip-edit.ts";
import type { Word } from "./data/types.ts";

const words: Word[] = Array.from({ length: 40 }, (_, i) => ({ i, w: `kata${i}`, s: i * 500, e: i * 500 + 400, conf: 0.9, lang: "ms" }));

test("cuts on word boundaries and keeps only real overrides inside the clip", () => {
  const r = checkClipEdit(words, { startIndex: 2, endIndex: 20, overrides: { "3": " Bakar  Arang ", "4": "kata4", "30": "luar", x: "y" } });
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.deepEqual(r.edit, { startMs: 1000, endMs: 10400, captionOverrides: { "3": "Bakar Arang" }, cropX: null, preset: "kunyit", deleted: [], highlight: [], timing: {}, scenes: [] });
  assert.deepEqual(r.corrections, [{ i: 3, wrong: "kata3", corrected: "Bakar Arang" }]);
});

test("rejects clips that are too short, reversed or out of range", () => {
  assert.equal(checkClipEdit(words, { startIndex: 2, endIndex: 5, overrides: {} }).ok, false);
  assert.equal(checkClipEdit(words, { startIndex: 10, endIndex: 2, overrides: {} }).ok, false);
  assert.equal(checkClipEdit(words, { startIndex: 0, endIndex: 99, overrides: {} }).ok, false);
});

test("applies overrides for display and SRT", () => {
  assert.equal(withOverrides(words, { "1": "Satu" })[1].w, "Satu");
  assert.equal(withOverrides(words, undefined), words);
});

test("crop position: auto (follow the speaker) or a fixed spot from 0 to 1", () => {
  const base = { startIndex: 0, endIndex: 20, overrides: {} };
  const ok = (cropX: unknown) => checkClipEdit(words, { ...base, cropX });
  assert.deepEqual((ok("auto") as { edit: { cropX: unknown } }).edit.cropX, null);
  assert.deepEqual((ok(undefined) as { edit: { cropX: unknown } }).edit.cropX, null);
  assert.equal((ok("0.25") as { edit: { cropX: unknown } }).edit.cropX, 0.25);
  assert.equal((ok(1) as { edit: { cropX: unknown } }).edit.cropX, 1);
  for (const bad of ["1.5", "-0.1", "abc", Number.NaN]) assert.equal(ok(bad).ok, false, String(bad));
});

test("caption preset: one of ours, default kunyit", () => {
  const base = { startIndex: 0, endIndex: 20, overrides: {} };
  const r = (preset: unknown) => checkClipEdit(words, { ...base, preset });
  assert.equal((r(undefined) as { edit: { preset: string } }).edit.preset, "kunyit");
  assert.equal((r("besar") as { edit: { preset: string } }).edit.preset, "besar");
  assert.equal(r("comic-sans").ok, false);
});

test("deleted words: kept inside the clip, as ranges, and the rest must still be 5 s", () => {
  const base = { startIndex: 0, endIndex: 20, overrides: {} };
  const r = checkClipEdit(words, { ...base, deleted: [5, 6, 7, 30, 12] });
  assert.ok(r.ok);
  if (r.ok) assert.deepEqual(r.edit.deleted, [[5, 7], [12, 12]]);
  const none = checkClipEdit(words, base);
  assert.ok(none.ok && none.edit.deleted.length === 0);
  const tooMuch = checkClipEdit(words, { ...base, deleted: Array.from({ length: 15 }, (_, i) => i) });
  assert.equal(tooMuch.ok, false);
  assert.equal(checkClipEdit(words, { ...base, deleted: "x" }).ok, false);
});
