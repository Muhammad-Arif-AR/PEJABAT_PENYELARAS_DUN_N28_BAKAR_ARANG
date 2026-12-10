import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanPayerRef, isReference, newReference, packageFor, PACKAGES, parseAdminEmails } from "./manual-pay.ts";

test("references are KM- plus 6 unambiguous characters, and vary", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 2000; i++) {
    const r = newReference();
    assert.ok(isReference(r), r);
    assert.doesNotMatch(r.slice(3), /[01OIL]/);
    seen.add(r);
  }
  assert.ok(seen.size > 1990);
  for (const bad of ["KM-ABC12", "km-ABCDEF", "KM-ABCDE0", "KM-ABCDEFG", "XKM-ABCDEF", null]) assert.equal(isReference(bad), false);
});

test("packages match the SQL approval (credits per item)", () => {
  const sql = { starter_month: 150, pro_month: 300, pro_year: 3600, topup_100: 100 };
  for (const p of PACKAGES) assert.equal(p.credits, sql[p.item], p.item);
  assert.equal(packageFor("pro_year")?.price, 790);
  assert.equal(packageFor("free"), null);
});

test("payer transaction number is cleaned", () => {
  assert.equal(cleanPayerRef("  2026121012345678 "), "2026121012345678");
  assert.equal(cleanPayerRef("<script>alert(1)</script>"), "scriptalert1/script");
  assert.equal(cleanPayerRef("ab"), null);
  assert.equal(cleanPayerRef("x".repeat(100))?.length, 64);
  assert.equal(cleanPayerRef(42), null);
});

test("admin emails", () => {
  assert.deepEqual(parseAdminEmails(" Arif@Contoh.test, ,bukan-emel, b@c.d "), ["arif@contoh.test", "b@c.d"]);
  assert.deepEqual(parseAdminEmails(undefined), []);
});
