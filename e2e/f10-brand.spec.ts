import { test, expect } from "@playwright/test";
import path from "node:path";
import os from "node:os";
import fs from "node:fs";
import { axe, guard } from "./helpers";

// A 1x1 PNG, and a file that claims to be one but is not.
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

test.describe("F10 brand template", () => {
  test("F10-H1 font, colour, logo and corner are kept and previewed", async ({ page }) => {
    const check = guard(page);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jenama-"));
    const logo = path.join(dir, "logo.png");
    fs.writeFileSync(logo, PNG);
    await page.goto("/jenama");
    await axe(page);
    await page.getByLabel("Fon kapsyen").selectOption("anton");
    await page.getByLabel("Warna sorotan").fill("#22aaee");
    await page.getByLabel(/^Logo/).setInputFiles(logo);
    await page.getByLabel("Bawah kiri").check();
    await page.getByRole("button", { name: "Simpan templat" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Templat jenama disimpan" })).toBeVisible();

    await page.reload();
    await expect(page.getByLabel("Warna sorotan")).toHaveValue("#22aaee");
    await expect(page.getByLabel("Bawah kiri")).toBeChecked();
    await expect(page.getByLabel("Fon kapsyen")).toHaveValue("anton");
    const caption = page.locator("figure p");
    await expect(caption).toHaveCSS("font-family", /Klip Anton/);
    await expect.poll(() => page.evaluate(() => document.fonts.check('16px "Klip Anton"'))).toBe(true);
    await expect(page.locator("figure img")).toHaveAttribute("src", /^data:image\/png;base64,/);
    await expect(page.locator("figure span", { hasText: "semua" })).toHaveCSS("color", "rgb(34, 170, 238)");
    await axe(page);

    await page.getByLabel("Buang logo").check();
    await page.getByRole("button", { name: "Simpan templat" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Templat jenama disimpan" })).toBeVisible();
    await page.reload();
    await expect(page.locator("figure img")).toHaveCount(0);
    await expect(page.getByLabel("Buang logo")).toHaveCount(0);
    check();
  });

  test("F10-E1 intro and outro need file storage: shown, not offered, in demo mode", async ({ page }) => {
    const check = guard(page);
    await page.goto("/jenama");
    await expect(page.getByRole("heading", { name: "Intro dan outro" })).toBeVisible();
    for (const name of [/^Intro \(video/, /^Outro \(video/]) await expect(page.getByLabel(name)).toBeDisabled();
    await expect(page.getByText("Perlu storan fail (R2) disambung dahulu.")).toHaveCount(2);
    const r = await page.request.post("/api/jenama/klip", { data: { kind: "intro", size: 1000, type: "video/mp4" } });
    expect(r.status()).toBe(503);
    check();
  });

  test("F10-N1 a file that is not PNG or JPEG is refused", async ({ page }) => {
    const check = guard(page);
    const fake = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "jenama-")), "logo.png");
    fs.writeFileSync(fake, "<svg xmlns='http://www.w3.org/2000/svg' onload='alert(1)'/>");
    await page.goto("/jenama");
    await page.getByLabel(/^Logo/).setInputFiles(fake);
    await page.getByRole("button", { name: "Simpan templat" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Logo mesti fail PNG atau JPEG." })).toBeVisible();
    check();
  });
});
