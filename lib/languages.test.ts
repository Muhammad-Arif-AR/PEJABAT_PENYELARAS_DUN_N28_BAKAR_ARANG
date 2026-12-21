import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CAPTION_LANGUAGE_CODES, isCaptionLanguage } from "./languages.ts";

test("caption languages match the worker and the database check", () => {
  const codes = [...CAPTION_LANGUAGE_CODES].sort();
  assert.ok(codes.length >= 20);
  const py = readFileSync("worker/klip_worker/translate.py", "utf8");
  const block = py.slice(py.indexOf("LANGUAGES = {"), py.indexOf("}", py.indexOf("LANGUAGES = {")));
  assert.deepEqual([...block.matchAll(/"([a-z]{2})":/g)].map((m) => m[1]).sort(), codes);
  const sql = readFileSync("supabase/migrations/20261210000008_caption_language.sql", "utf8");
  const list = sql.match(/caption_language in \(([^)]*)\)/)![1];
  assert.deepEqual([...list.matchAll(/'([a-z]{2})'/g)].map((m) => m[1]).sort(), codes);
});

test("isCaptionLanguage", () => {
  assert.equal(isCaptionLanguage("en"), true);
  assert.equal(isCaptionLanguage("xx"), false);
  assert.equal(isCaptionLanguage(undefined), false);
});
