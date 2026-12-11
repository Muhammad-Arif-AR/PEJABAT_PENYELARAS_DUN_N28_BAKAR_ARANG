import { test, expect } from "@playwright/test";
import { uniq, axe, balance, guard, newProjectFromLink, waitForClips } from "./helpers";

// The link probe fetches a made-up host from the browser; that failure is expected.
const PROBE = [/ERR_|Failed to load resource/];

test.describe("F01 first clips from a link", () => {
  test("F01-H1 link to clips: stages, credits held then used, gallery", async ({ page }) => {
    const check = guard(page, PROBE);
    await page.goto("/projek");
    const before = await balance(page);
    await axe(page);
    await newProjectFromLink(page, "Ujian F01 pautan", 2);
    await expect(page).toHaveURL(/\/projek\/p-/);
    await expect(page.getByRole("progressbar").first()).toBeVisible();
    await axe(page);
    expect(await balance(page)).toBe(before - 2);
    await waitForClips(page);
    await expect(page.getByRole("heading", { name: "Ujian F01 pautan" })).toBeVisible();
    expect(await page.getByRole("checkbox").count()).toBeGreaterThanOrEqual(3);
    await axe(page);
    expect(await balance(page)).toBe(before - 2);
    check();
  });

  test("F01-H3 genre hint: six choices, auto by default, project starts", async ({ page }) => {
    const check = guard(page, PROBE);
    await page.goto("/projek/baharu?pautan=" + encodeURIComponent("https://contoh.test/genre.mp4"));
    const genre = page.getByLabel("Jenis video");
    await expect(genre).toHaveValue("auto");
    await expect(genre.locator("option")).toHaveCount(6);
    await genre.selectOption({ label: "Podcast / temu bual" });
    await page.getByLabel("Tempoh video (minit)").fill("1");
    await page.getByLabel("Tajuk projek").fill("Ujian genre " + uniq());
    await page.getByRole("button", { name: "Jana klip" }).click();
    await expect(page).toHaveURL(/\/projek\/p-/);
    check();
  });

  test("F01-H2 process only part of the video: charged for that part", async ({ page }) => {
    const check = guard(page, PROBE);
    await page.goto("/projek");
    const before = await balance(page);
    await page.goto("/projek/baharu?pautan=" + encodeURIComponent("https://contoh.test/julat.mp4"));
    await page.getByLabel("Tempoh video (minit)").fill("50");
    await page.getByLabel("Tajuk projek").fill("Julat " + uniq());
    await expect(page.getByText("50 kredit")).toBeVisible();
    await page.getByLabel(/Proses sebahagian sahaja/).check();
    await page.getByLabel("Dari minit").fill("40");
    await page.getByLabel("Hingga minit").fill("10");
    await expect(page.getByText("Julat masa mesti sekurang-kurangnya 1 minit.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Jana klip" })).toBeDisabled();
    await page.getByLabel("Dari minit").fill("10");
    await page.getByLabel("Hingga minit").fill("15");
    await expect(page.getByText("5 kredit")).toBeVisible();
    await axe(page);
    await page.getByRole("button", { name: "Jana klip" }).click();
    await expect(page).toHaveURL(/\/projek\/p-/);
    expect(await balance(page)).toBe(before - 5);
    check();
  });

  test("F01-E1 YouTube link refused before anything is spent", async ({ page }) => {
    const check = guard(page, PROBE);
    await page.goto("/projek/baharu?pautan=" + encodeURIComponent("https://www.youtube.com/watch?v=abc"));
    await page.getByRole("textbox", { name: "Pautan" }).blur();
    await expect(page.getByText(/YouTube tidak disokong/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Jana klip" })).toBeDisabled();
    check();
  });

  test("F01-E2 not enough credits: clear message and upgrade link", async ({ page }) => {
    const check = guard(page, PROBE);
    await page.goto("/projek/baharu?pautan=" + encodeURIComponent("https://contoh.test/panjang.mp4"));
    await page.getByLabel("Tempoh video (minit)").fill("600"); // the form max; above any demo balance
    await page.getByLabel("Tajuk projek").fill("Terlalu panjang");
    await expect(page.getByText(/Kredit tidak cukup: perlu \d+ lagi/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Jana klip" })).toBeDisabled();
    await expect(page.getByRole("link", { name: "Naik taraf pelan" })).toHaveAttribute("href", "/bil");
    await expect(page).toHaveURL(/baharu/);
    check();
  });

  test("F01-E3 cancel during processing returns the credits", async ({ page }) => {
    const check = guard(page, PROBE);
    await page.goto("/projek");
    const before = await balance(page);
    await newProjectFromLink(page, "Ujian batal", 3);
    await expect(page).toHaveURL(/\/projek\/p-/);
    await page.getByRole("button", { name: /Batal dan pulangkan 3 kredit/ }).click();
    await expect(page.getByText(/dibatalkan/i).first()).toBeVisible();
    expect(await balance(page)).toBe(before);
    check();
  });

  test("F01-E4 double click on submit creates one project", async ({ page }) => {
    const check = guard(page, PROBE);
    await page.goto("/projek");
    const before = await balance(page);
    await page.goto("/projek/baharu?pautan=" + encodeURIComponent("https://contoh.test/dua-kali.mp4"));
    await page.getByLabel("Tempoh video (minit)").fill("1");
    const title = "Klik dua kali " + uniq();
    await page.getByLabel("Tajuk projek").fill(title);
    const go = page.getByRole("button", { name: "Jana klip" });
    await go.dblclick();
    await expect(page).toHaveURL(/\/projek\/p-/);
    await page.goto("/projek");
    await expect(page.getByText(title)).toHaveCount(1);
    expect(await balance(page)).toBe(before - 1);
    check();
  });

  test("F01-E5 mobile width: no sideways scroll on the main screens", async ({ page }) => {
    const check = guard(page, PROBE);
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ["/", "/projek", "/projek/baharu", "/projek/p-ceramah", "/jenama", "/tetapan", "/bil"]) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
    check();
  });

  test("F01-E6 a failed project says why and charged nothing", async ({ page }) => {
    const check = guard(page);
    await page.goto("/projek/p-gagal");
    await expect(page.getByText(/Kredit telah dipulangkan/)).toBeVisible();
    await axe(page);
    check();
  });

  test("F01-N1 a project that does not exist is a 404 page", async ({ page }) => {
    const check = guard(page, [/404/]);
    const r = await page.goto("/projek/p-tiada");
    expect(r?.status()).toBe(404);
    await expect(page.getByRole("link", { name: /projek/i }).first()).toBeVisible();
    check();
  });
});
