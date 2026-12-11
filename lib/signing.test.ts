import { test } from "node:test";
import assert from "node:assert/strict";
import { sign, verify } from "./signing.ts";

test("worker signatures: valid, tampered, wrong secret, replayed", () => {
  const body = JSON.stringify({ project_id: "p1", event: "done" });
  const { timestamp, signature } = sign(body, "s3cret");
  assert.ok(verify(body, "s3cret", String(timestamp), signature));
  assert.ok(!verify(body.replace("done", "failed"), "s3cret", String(timestamp), signature));
  assert.ok(!verify(body, "other", String(timestamp), signature));
  assert.ok(!verify(body, "s3cret", String(timestamp), signature, Date.now() + 10 * 60_000));
  assert.ok(!verify(body, "s3cret", null, signature));
});
