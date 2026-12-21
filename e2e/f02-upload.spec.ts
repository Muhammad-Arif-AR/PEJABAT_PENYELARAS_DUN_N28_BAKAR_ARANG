import { test, expect } from "@playwright/test";
import path from "node:path";
import { axe, balance, guard, waitForClips } from "./helpers";

test.describe("F02 upload a file", () => {
  test("F02-H1 the duration is read in the browser and charged at the 1-credit minimum", async ({ page }) => {
    const check = guard(page);
    await page.goto("/projek");
    const before = await balance(page);
    await page.goto("/projek/baharu?muatnaik=1");
    await axe(page);
    await page.getByLabel("Fail video", { exact: true }).setInputFiles(path.join(__dirname, "fixtures/pendek.mp4"));
    await expect(page.getByText("Tempoh:")).toBeVisible();
    await expect(page.getByText(/1 kredit/).first()).toBeVisible();
    await page.getByRole("button", { name: "Jana klip" }).click();
    await expect(page).toHaveURL(/\/projek\/p-/);
    expect(await balance(page)).toBe(before - 1);
    await waitForClips(page);
    check();
  });

  test("F02-E1 a file that is not a video is refused", async ({ page }) => {
    const check = guard(page);
    await page.goto("/projek/baharu?muatnaik=1");
    await page.getByLabel("Fail video", { exact: true }).setInputFiles({ name: "nota.mp4", mimeType: "video/mp4", buffer: Buffer.from("bukan video") });
    await expect(page.getByLabel("Tempoh video (minit)")).toBeVisible(); // unreadable file: asks for the duration by hand
    check();
  });
});
