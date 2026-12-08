import { test, expect } from "@playwright/test";
import { axe, guard } from "./helpers";

test.describe("F04 export several clips", () => {
  test("F04-H1 select two clips, SRT downloads, MP4 off in demo, Esc closes", async ({ page }) => {
    const check = guard(page);
    await page.goto("/projek/p-ceramah");
    const boxes = page.getByRole("checkbox");
    await boxes.nth(0).check();
    await boxes.nth(1).check();
    await page.getByRole("button", { name: "Eksport 2 klip" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: "Eksport 2 klip" })).toBeVisible();
    await axe(page);
    const [download] = await Promise.all([page.waitForEvent("download"), dialog.getByRole("link", { name: "SRT" }).first().click()]);
    const text = await (await import("node:fs/promises")).readFile((await download.path())!, "utf8");
    expect(text).toMatch(/^1\n00:00:0\d,\d{3} --> 00:00:0\d,\d{3}\n/);
    await expect(dialog.getByRole("button", { name: "MP4" }).first()).toBeDisabled();
    const shape = dialog.getByLabel("Bentuk video MP4");
    await expect(shape).toHaveValue("asal");
    await expect(shape.locator("option")).toHaveCount(4);
    const [xmlDl] = await Promise.all([page.waitForEvent("download"), dialog.getByRole("link", { name: "XML" }).first().click()]);
    expect(xmlDl.suggestedFilename()).toMatch(/\.xml$/);
    const xml = await (await import("node:fs/promises")).readFile((await xmlDl.path())!, "utf8");
    expect(xml).toContain("<xmeml version=\"4\">");
    expect(xml).toMatch(/<clipitem id="video-1">/);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.getByRole("button", { name: "Eksport 2 klip" })).toBeFocused();
    check();
  });

  test("F04-E1 export button is off until something is selected", async ({ page }) => {
    const check = guard(page);
    await page.goto("/projek/p-ceramah");
    await expect(page.getByRole("button", { name: /^Eksport/ })).toBeDisabled();
    check();
  });

  test("F04-N1 export API refuses bad input and demo MP4", async ({ request }) => {
    expect((await request.post("/api/exports", { data: { projectId: "x" } })).status()).toBe(400);
    const r = await request.post("/api/exports", {
      data: { projectId: "00000000-0000-4000-8000-000000000001", clipId: "00000000-0000-4000-8000-000000000002", format: "mp4" },
    });
    expect(r.status()).toBe(400);
    expect((await r.json()).error).toMatch(/mod demo/);
    expect((await request.get("/api/exports/00000000-0000-4000-8000-000000000001/download")).status()).toBe(404);
    const shape = await request.post("/api/exports", {
      data: { projectId: "00000000-0000-4000-8000-000000000001", clipId: "00000000-0000-4000-8000-000000000002", format: "mp4", aspect: "4:3" },
    });
    expect(shape.status()).toBe(400);
    expect((await shape.json()).error).toBe("bad request");
    expect((await request.get("/api/klip/p-ceramah/tiada/xml")).status()).toBe(404);
  });
});

test("F04-E2 the SRT follows the workspace spelling choice", async ({ page, request }) => {
  await page.goto("/projek/p-ceramah");
  const href = (await page.getByRole("link").filter({ has: page.getByRole("heading") }).first().getAttribute("href"))!;
  const [, , pid, , cid] = href.split("/");
  const srt = await (await request.get(`/api/klip/${pid}/${cid}/srt`)).text();
  expect(srt).not.toMatch(/\btak\b/);
  expect(srt).toMatch(/\btidak\b/);
});
