import { test } from "node:test";
import assert from "node:assert/strict";
import { checkScenes, MAX_SCENES } from "./scenes.ts";

test("keeps scenes inside the clip, sorted, one per word, rounded", () => {
  const r = checkScenes([{ from: 9, x: 0.12345 }, { from: 4, x: null }, { from: 2, x: 0.5 }, { from: 9, x: 1 }, { from: 30, x: 0 }], 2, 20);
  assert.deepEqual(r, { ok: true, scenes: [{ from: 4, x: null }, { from: 9, x: 1 }] });
  assert.deepEqual(checkScenes(undefined, 0, 5), { ok: true, scenes: [] });
});

test("refuses malformed input and too many scenes", () => {
  for (const bad of ["x", [1], [{ from: 1.5, x: 0 }], [{ from: 3, x: 2 }], [{ from: 3, x: "0.5" }], [null]]) {
    assert.equal(checkScenes(bad, 0, 100).ok, false, JSON.stringify(bad));
  }
  const many = Array.from({ length: MAX_SCENES + 1 }, (_, k) => ({ from: k + 1, x: null }));
  assert.equal(checkScenes(many, 0, 100).ok, false);
});
