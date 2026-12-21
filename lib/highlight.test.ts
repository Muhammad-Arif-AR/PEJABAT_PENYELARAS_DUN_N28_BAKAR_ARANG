import { test } from "node:test";
import assert from "node:assert/strict";
import { autoKeywords, checkHighlight, MAX_HIGHLIGHT } from "./highlight.ts";

const W = (texts: string[]) => texts.map((w, i) => ({ i, w, s: i * 300, e: i * 300 + 250, conf: 1, lang: "ms" as const }));

test("autoKeywords picks numbers and vocabulary words inside the range", () => {
  const words = W(["Di", "Bakar", "Arang,", "RM50", "juta", "untuk", "2027.", "bakar"]);
  assert.deepEqual(autoKeywords(words, ["Bakar Arang", "Di"], 0, 6), [1, 2, 3, 6]);
  assert.deepEqual(autoKeywords(words, [], 0, 7), [3, 6]);
  assert.deepEqual(autoKeywords(words, ["Sungai Petani"], 0, 7, { "4": "Petani" }), [3, 4, 6]);
});

test("checkHighlight keeps clean indices and refuses junk", () => {
  assert.deepEqual(checkHighlight([5, 3, 3, 99, -1], 0, 10), [3, 5]);
  assert.deepEqual(checkHighlight(undefined, 0, 10), []);
  assert.equal(checkHighlight([1.5], 0, 10), null);
  assert.equal(checkHighlight("1,2", 0, 10), null);
  assert.equal(checkHighlight(Array.from({ length: MAX_HIGHLIGHT + 1 }, (_, i) => i), 0, 1000), null);
});
