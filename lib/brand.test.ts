import { test } from "node:test";
import assert from "node:assert/strict";
import { checkBrand, isBumperKey, MAX_LOGO_BYTES, sniffLogo } from "./brand.ts";

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);
const JPG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0]);

test("logo type comes from the bytes", () => {
  assert.equal(sniffLogo(PNG), "image/png");
  assert.equal(sniffLogo(JPG), "image/jpeg");
  assert.equal(sniffLogo(new TextEncoder().encode("<svg onload=alert(1)>")), null);
  assert.equal(sniffLogo(new Uint8Array()), null);
});

test("checkBrand validates colour, position and logo", () => {
  const base = { highlight: "#12ABef", font: "anton", logoPosition: "br", removeLogo: false, logo: null };
  const ok = checkBrand(base);
  assert.ok(ok.ok && ok.input.highlight === "#12abef" && ok.input.font === "anton" && ok.input.logo === null);
  assert.equal(checkBrand({ ...base, font: "Comic Sans" }).ok, false);
  assert.equal(checkBrand({ ...base, highlight: "red" }).ok, false);
  assert.equal(checkBrand({ ...base, logoPosition: "middle" }).ok, false);
  const withLogo = checkBrand({ ...base, logo: PNG });
  assert.ok(withLogo.ok && withLogo.input.logo !== null && withLogo.input.logo !== "remove" && withLogo.input.logo.type === "image/png");
  assert.equal(checkBrand({ ...base, logo: new TextEncoder().encode("GIF89a") }).ok, false);
  assert.equal(checkBrand({ ...base, logo: new Uint8Array(MAX_LOGO_BYTES + 1).fill(0xff) }).ok, false);
  const removed = checkBrand({ ...base, removeLogo: true, logo: PNG });
  assert.ok(removed.ok && removed.input.logo === "remove");
});

test("bumper keys must be the workspace's own, as the upload route makes them", () => {
  const ws = "11111111-2222-4333-8444-555555555555";
  const u = "0a1b2c3d-1111-4222-8333-444455556666";
  assert.ok(isBumperKey(`ws/${ws}/brand/intro-${u}.mp4`, ws, "intro"));
  assert.ok(isBumperKey(`ws/${ws}/brand/outro-${u}.mov`, ws, "outro"));
  assert.equal(isBumperKey(`ws/${ws}/brand/intro-${u}.mp4`, ws, "outro"), false);
  assert.equal(isBumperKey(`ws/other/brand/intro-${u}.mp4`, ws, "intro"), false);
  assert.equal(isBumperKey(`ws/${ws}/brand/intro-${u}.mp4/../../src/x.mp4`, ws, "intro"), false);
  assert.equal(isBumperKey(`ws/${ws}/brand/intro-${u}.exe`, ws, "intro"), false);
  assert.equal(isBumperKey(`ws/${ws}/src/${u}.mp4`, ws, "intro"), false);
  assert.equal(isBumperKey(null, ws, "intro"), false);
});
