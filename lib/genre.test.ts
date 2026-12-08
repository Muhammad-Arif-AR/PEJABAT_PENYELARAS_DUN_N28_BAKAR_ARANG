import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GENRES, toGenre } from "./genre.ts";

test("toGenre keeps known keys and falls back to auto", () => {
  assert.equal(toGenre("podcast"), "podcast");
  for (const bad of [null, undefined, "", "constructor", "PODCAST", 3]) assert.equal(toGenre(bad), "auto");
});

test("every genre except auto has guidance in the worker", () => {
  const py = readFileSync(new URL("../worker/klip_worker/pick.py", import.meta.url), "utf8");
  for (const [k] of GENRES) if (k !== "auto") assert.match(py, new RegExp(`"${k}":`), k);
});
