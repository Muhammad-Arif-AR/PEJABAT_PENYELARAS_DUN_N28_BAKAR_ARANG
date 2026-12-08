import { test, expect } from "@playwright/test";
import { axe, guard } from "./helpers";

const NOT_FOUND = [/404/];

test.describe("F07 share a project by public link", () => {
  test("F07-H1 share: link opens a read-only gallery without private details", async ({ page, browser }) => {
    const check = guard(page);
    await page.goto("/projek/p-ceramah");
    const stop = page.getByRole("button", { name: "Hentikan perkongsian" });
    if (await stop.count()) { await stop.click(); await expect(page.getByRole("button", { name: "Kongsi projek" })).toBeVisible(); }
    await page.getByRole("button", { name: "Kongsi projek" }).click();
    const box = page.getByLabel("Pautan kongsi");
    await expect(box).toHaveValue(/\/s\/[0-9A-Za-z]{12}$/);
    await axe(page);
    const path = new URL(await box.inputValue()).pathname;

    // a visitor with no session
    const ctx = await browser.newContext();
    const visitor = await ctx.newPage();
    const vcheck = guard(visitor);
    await visitor.goto(path);
    await expect(visitor.getByRole("heading", { level: 1, name: "Majlis dialog komuniti" })).toBeVisible();
    await expect(visitor.getByText(/\d+ klip daripada video/)).toBeVisible();
    expect(await visitor.getByRole("listitem").count()).toBeGreaterThan(0);
    const body = await visitor.locator("body").innerText();
    expect(body).not.toMatch(/kredit|p-ceramah\.mp4|Edit|Eksport/);
    expect(await visitor.locator('meta[name="robots"]').getAttribute("content")).toContain("noindex");
    await axe(visitor);
    vcheck();
    await ctx.close();
    check();
  });

  test("F07-N1 stop sharing: the old link stops working", async ({ page }) => {
    const check = guard(page, NOT_FOUND);
    await page.goto("/projek/p-ceramah");
    if (!(await page.getByLabel("Pautan kongsi").count())) await page.getByRole("button", { name: "Kongsi projek" }).click();
    const path = new URL(await page.getByLabel("Pautan kongsi").inputValue()).pathname;
    await page.getByRole("button", { name: "Hentikan perkongsian" }).click();
    await expect(page.getByLabel("Pautan kongsi")).toHaveCount(0);
    const r = await page.goto(path);
    expect(r?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Halaman tidak dijumpai" })).toBeVisible();
    check();
  });

  test("F07-N2 a made-up or malformed slug is a 404", async ({ page }) => {
    const check = guard(page, NOT_FOUND);
    for (const slug of ["AAAAAAAAAAAA", "x", "..%2F..%2Fapi"]) {
      const r = await page.goto(`/s/${slug}`);
      expect(r?.status(), slug).toBe(404);
    }
    check();
  });

  test("F07-E1 a project still processing has no share control", async ({ page }) => {
    const check = guard(page);
    await page.goto("/projek/p-gagal");
    await expect(page.getByRole("button", { name: "Kongsi projek" })).toHaveCount(0);
    check();
  });
});
