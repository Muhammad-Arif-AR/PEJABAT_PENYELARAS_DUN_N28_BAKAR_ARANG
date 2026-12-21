import { test } from "node:test";
import assert from "node:assert/strict";
import { billableMs, checkRange } from "./range.ts";

const H = 60 * 60_000;

test("no range: the whole video is processed and charged", () => {
  assert.deepEqual(checkRange(H, "", ""), { ok: true, range: null });
  assert.equal(billableMs(H, null), H);
});

test("a range in minutes is charged for its length only", () => {
  const r = checkRange(H, "10", "40");
  assert.deepEqual(r, { ok: true, range: { startMs: 10 * 60_000, endMs: 40 * 60_000 } });
  assert.equal(billableMs(H, r.ok ? r.range : null), 30 * 60_000);
  assert.deepEqual(checkRange(H, "", "5"), { ok: true, range: { startMs: 0, endMs: 5 * 60_000 } });
  assert.deepEqual(checkRange(H, "50", ""), { ok: true, range: { startMs: 50 * 60_000, endMs: H } });
});

test("bad ranges are refused", () => {
  for (const [a, b] of [["40", "10"], ["10", "10.5"], ["-1", "5"], ["x", "5"], ["10", "61"]]) {
    assert.equal(checkRange(H, a, b).ok, false, `${a}-${b}`);
  }
});
