import { test } from "node:test";
import assert from "node:assert/strict";
import { checkTiming, MAX_SHIFT_MS } from "./timing.ts";

const W = (n: number) => Array.from({ length: n }, (_, i) => ({ i, w: `w${i}`, s: i * 500, e: i * 500 + 400, conf: 1, lang: "ms" as const }));

test("accepts moves within the neighbours and drops unchanged ones", () => {
  const r = checkTiming(W(10), { "3": [1200, 1900], "4": [2000, 2400], "99": [0, 1] }, 1, 8);
  assert.deepEqual(r, { ok: true, timing: { "3": [1200, 1900] } });
});

test("refuses overlaps past a neighbour, outside the clip, too short or malformed", () => {
  const ws = W(10);
  assert.equal(checkTiming(ws, { "3": [900, 1400] }, 1, 8).ok, false);     // before w2 starts
  assert.equal(checkTiming(ws, { "3": [1500, 2500] }, 1, 8).ok, false);    // past w4's end
  assert.equal(checkTiming(ws, { "1": [400, 900] }, 1, 8).ok, false);      // before the clip
  assert.equal(checkTiming(ws, { "3": [1500, 1520] }, 1, 8).ok, false);    // 20 ms
  assert.equal(checkTiming(ws, { "3": [1500.5, 1800] }, 1, 8).ok, false);
  assert.equal(checkTiming(ws, { "3": "1500,1800" }, 1, 8).ok, false);
  assert.equal(checkTiming(ws, [1, 2], 1, 8).ok, false);
  assert.deepEqual(checkTiming(ws, undefined, 1, 8), { ok: true, timing: {} });
});

test("a word cannot move more than the maximum shift", () => {
  const ws = Array.from({ length: 3 }, (_, i) => ({ i, w: `w${i}`, s: i * 10_000, e: i * 10_000 + 400, conf: 1, lang: "ms" as const }));
  assert.equal(checkTiming(ws, { "1": [10_000 - MAX_SHIFT_MS - 1, 10_400] }, 0, 2).ok, false);
  assert.equal(checkTiming(ws, { "1": [10_000 - MAX_SHIFT_MS, 10_400] }, 0, 2).ok, true);
});
