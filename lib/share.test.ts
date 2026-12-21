import { test } from "node:test";
import assert from "node:assert/strict";
import { isShareSlug, newShareSlug, sharedFirstLine, SLUG_LEN } from "./share.ts";

test("slugs are the right shape and differ", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 500; i++) {
    const s = newShareSlug();
    assert.equal(s.length, SLUG_LEN);
    assert.ok(isShareSlug(s));
    seen.add(s);
  }
  assert.equal(seen.size, 500);
});

test("isShareSlug rejects anything else", () => {
  for (const bad of ["", "abc", "a".repeat(13), "abc/def..ghi", "abcdefghijk-", "ábcdefghijkl"]) assert.equal(isShareSlug(bad), false, bad);
});

test("sharedFirstLine applies spelling and fixes and drops cut words", () => {
  const words = [
    { i: 0, w: "saya", s: 0, e: 300, conf: 1, lang: "ms" as const },
    { i: 1, w: "tak", s: 300, e: 600, conf: 1, lang: "ms" as const },
    { i: 2, w: "eh", s: 600, e: 900, conf: 1, lang: "ms" as const },
    { i: 3, w: "bakar", s: 900, e: 1200, conf: 1, lang: "ms" as const },
  ];
  const clip = { startMs: 0, endMs: 2000, captionOverrides: { "3": "Bakar Arang" }, deleted: [[2, 2]] as Array<[number, number]> };
  assert.equal(sharedFirstLine(words, clip, "baku"), "saya tidak Bakar Arang");
  assert.equal(sharedFirstLine(words, clip, "sebutan"), "saya tak Bakar Arang");
});
