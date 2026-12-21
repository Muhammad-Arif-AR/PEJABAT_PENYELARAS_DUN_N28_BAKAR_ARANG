import { test } from "node:test";
import assert from "node:assert/strict";
import { captionWord, spellWords } from "./spelling.ts";

// Same cases as worker/tests/test_text.py::test_caption_spelling: the web SRT and the burned-in captions must agree.
test("caption spelling matches the worker", () => {
  assert.equal(captionWord("tak", "baku"), "tidak");
  assert.equal(captionWord("Nak,", "baku"), "Hendak,");
  assert.equal(captionWord("tak", "sebutan"), "tak");
  assert.equal(captionWord("yg", "sebutan"), "yang");
  assert.equal(captionWord("rumah", "baku"), "rumah");
  assert.equal(captionWord("(camne?)", "baku"), "(macam mana?)");
  assert.equal(captionWord("constructor", "baku"), "constructor");
});

test("an override wins over the spelling rule", () => {
  const words = [{ i: 0, w: "tak", s: 0, e: 100 }, { i: 1, w: "nak", s: 100, e: 200 }];
  assert.deepEqual(spellWords(words, "baku", { "1": "mahu" }).map((w) => w.w), ["tidak", "mahu"]);
});
