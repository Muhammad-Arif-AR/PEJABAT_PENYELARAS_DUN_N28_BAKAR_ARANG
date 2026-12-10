import { test } from "node:test";
import assert from "node:assert/strict";
import { creditsFor, formatDuration } from "./credits.ts";
import { checkLink } from "./sources.ts";
import { captionLines, toSrt } from "./captions.ts";

test("credits: minutes rounded down, minimum 1", () => {
  assert.equal(creditsFor(29_999), 1);
  assert.equal(creditsFor(30 * 60_000 + 59_000), 30);
  assert.equal(creditsFor(0), 1);
});

test("duration formatting", () => {
  assert.equal(formatDuration(48_000), "0:48");
  assert.equal(formatDuration(3_725_000), "1:02:05");
});

test("links: YouTube refused, direct links accepted", () => {
  assert.equal(checkLink("https://www.youtube.com/watch?v=x").ok, false);
  assert.equal(checkLink("https://youtu.be/x").ok, false);
  assert.equal(checkLink("bukan pautan").ok, false);
  assert.equal(checkLink("https://contoh.my/video.mp4").ok, true);
});

test("captions: split on sentence end and max words, timed from clip start", () => {
  const words = "Saya nak cakap satu perkara. Ini penting untuk semua orang di sini".split(" ")
    .map((w, i) => ({ i, w, s: 1000 + i * 300, e: 1000 + i * 300 + 250, conf: 1, lang: "ms" as const }));
  const lines = captionLines(words, 1000, 10_000);
  assert.equal(lines[0].text, "Saya nak cakap satu perkara.");
  assert.equal(lines[0].start, 0);
  assert.ok(lines.every((l) => l.text.split(" ").length <= 5));
  assert.match(toSrt(lines), /^1\n00:00:00,000 --> 00:00:01,450\nSaya nak cakap satu perkara\.\n/);
});

test("EXPORT_KEEP_DAYS matches export_keep_days() in the migration", async () => {
  const { EXPORT_KEEP_DAYS } = await import("./billing.ts");
  const { readFileSync } = await import("node:fs");
  const sql = readFileSync(new URL("../supabase/migrations/20261210000007_monthly_packages.sql", import.meta.url), "utf8");
  for (const [plan, days] of Object.entries(EXPORT_KEEP_DAYS)) {
    if (plan === "free") assert.match(sql, new RegExp(`else ${days} end`));
    else assert.match(sql, new RegExp(`'${plan}' then ${days}\\b`));
  }
});

test("package minutes and free minutes match the SQL that grants them", async () => {
  const { FREE_CREDITS, ITEM_PLAN, PLAN_CREDITS } = await import("./billing.ts");
  const { readFileSync } = await import("node:fs");
  const sql = readFileSync(new URL("../supabase/migrations/20261210000007_monthly_packages.sql", import.meta.url), "utf8");
  for (const [item, plan] of Object.entries(ITEM_PLAN)) {
    assert.match(sql, new RegExp(`when '${item}'\\s+then credits := ${PLAN_CREDITS[plan].month};\\s+new_plan := '${plan}'`));
  }
  assert.equal(sql.match(new RegExp(`'free_monthly', ${FREE_CREDITS}, ${FREE_CREDITS}`, "g"))?.length, 2);
});
