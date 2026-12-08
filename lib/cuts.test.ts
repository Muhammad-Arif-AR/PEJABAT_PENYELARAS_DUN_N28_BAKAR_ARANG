import { test } from "node:test";
import assert from "node:assert/strict";
import { keepSegments, retime, toRanges } from "./cuts.ts";
import type { Word } from "./data/types.ts";

// Same cases as worker/tests/test_cuts.py: SRT from the web and the worker's render must agree.
const W = (n: number): Word[] => Array.from({ length: n }, (_, i) => ({ i, w: `w${i}`, s: i * 500, e: i * 500 + 400, conf: 0.9, lang: "ms" }));

test("cuts match the worker", () => {
  assert.deepEqual(keepSegments(W(20), 0, 9900, []), [[0, 9900]]);
  assert.deepEqual(keepSegments(W(20), 0, 9900, [[4, 6]]), [[0, 2000], [3500, 9900]]);
  assert.deepEqual(keepSegments(W(20), 0, 9900, [[0, 1], [19, 19]]), [[1000, 9500]]);
  const out = retime(W(10), keepSegments(W(10), 0, 4900, [[2, 3]]));
  assert.deepEqual(out.map((w) => w.w), ["w0", "w1", "w4", "w5", "w6", "w7", "w8", "w9"]);
  assert.equal(out[2].s, 1000);
  assert.equal(out[out.length - 1].e, 3900);
});

test("a set of deleted words becomes sorted ranges", () => {
  assert.deepEqual(toRanges([7, 3, 4, 5, 9, 8]), [[3, 5], [7, 9]]);
  assert.deepEqual(toRanges([]), []);
});
