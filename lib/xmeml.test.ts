import { test } from "node:test";
import assert from "node:assert/strict";
import { toXmeml } from "./xmeml.ts";

test("one cut per kept part, back to back on the timeline, in frames at 30 fps", () => {
  const x = toXmeml({ title: "Banjir & <amaran>", fileName: "majlis dialog.mp4", sourceDurationMs: 600_000, keep: [[10_000, 12_000], [13_000, 20_000]], aspect: "9:16" });
  assert.match(x, /^<\?xml version="1.0"/);
  assert.match(x, /<name>Banjir &amp; &lt;amaran&gt;<\/name>/);
  assert.match(x, /<pathurl>file:\/\/localhost\/majlis%20dialog.mp4<\/pathurl>/);
  assert.match(x, /<clipitem id="video-1">.*<start>0<\/start><end>60<\/end><in>300<\/in><out>360<\/out>/s);
  assert.match(x, /<clipitem id="video-2">.*<start>60<\/start><end>270<\/end><in>390<\/in><out>600<\/out><file id="file-1"\/>/s);
  assert.match(x, /<clipitem id="audio-2">.*<sourcetrack><mediatype>audio<\/mediatype>/s);
  assert.match(x, /<sequence id="sequence-1"><name>[^<]*<\/name><duration>270<\/duration>/);
  assert.match(x, /<width>1080<\/width><height>1920<\/height>/);
  assert.equal((x.match(/<file id="file-1">/g) ?? []).length, 1); // defined once, referenced after
});
