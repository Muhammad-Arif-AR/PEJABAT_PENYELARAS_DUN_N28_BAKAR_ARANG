import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanSoundsLike, cleanTerm, parseVocabCsv } from "./vocab.ts";

test("parses a vocabulary CSV with header, quotes and blank lines", () => {
  const rows = parseVocabCsv('istilah,bunyi seperti\n"Bakar Arang", "bakar arung;bakaran"\n\nYB Ali,y b ali\nKedah\n');
  assert.deepEqual(rows, [
    { term: "Bakar Arang", soundsLike: ["bakar arung", "bakaran"] },
    { term: "YB Ali", soundsLike: ["y b ali"] },
    { term: "Kedah", soundsLike: [] },
  ]);
});

test("cleans terms and drops duplicates and the term itself from sounds-like", () => {
  assert.equal(cleanTerm("  Sungai   Petani "), "Sungai Petani");
  assert.deepEqual(cleanSoundsLike("Sungai Petani; sg petani;SG PETANI", "Sungai Petani"), ["sg petani"]);
});
