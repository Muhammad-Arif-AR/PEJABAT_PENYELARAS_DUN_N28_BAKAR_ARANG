import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
// @ts-expect-error plain .mjs script without types
import { buildSetupSql } from "../scripts/setup-sql.mjs";

test("supabase/pasang-sekali.sql matches the migrations (run node scripts/setup-sql.mjs)", () => {
  assert.equal(readFileSync("supabase/pasang-sekali.sql", "utf8"), buildSetupSql(process.cwd()));
});
