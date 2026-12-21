import { test, expect } from "@playwright/test";
import path from "node:path";
import os from "node:os";
import fs from "node:fs";
import { axe, guard, uniq } from "./helpers";

test.describe("F05 vocabulary and caption settings (the Malay differentiator)", () => {
  test("F05-H1 add, refuse a duplicate, import CSV, delete", async ({ page }) => {
    const check = guard(page);
    const u = uniq();
    await page.goto("/jenama");
    await axe(page);
    await page.getByLabel("Ejaan betul").fill(`Dato' Seri Ujian Émile ${u}`);
    await page.getByLabel(/Bunyi seperti/).fill("dato seri ujian; datuk seri ujian");
    await page.getByRole("button", { name: "Tambah" }).click();
    await expect(page.getByRole("status")).toContainText("ditambah");
    await expect(page.getByRole("cell", { name: `Dato' Seri Ujian Émile ${u}`, exact: true })).toBeVisible();
    await page.getByLabel("Ejaan betul").fill(`dato' seri ujian émile ${u}`);
    await page.getByRole("button", { name: "Tambah" }).click();
    await expect(page.getByText(/sudah ada dalam kamus/)).toBeVisible();

    const csv = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "kamus-")), "kamus.csv");
    fs.writeFileSync(csv, `istilah,bunyi seperti\nKampung Ujian ${u},kg ujian\nDato' Seri Ujian Émile ${u},x\n`);
    await page.getByLabel("Fail CSV").setInputFiles(csv);
    await page.getByRole("button", { name: "Import" }).click();
    await expect(page.getByText("1 istilah ditambah, 1 sudah ada.")).toBeVisible();

    await page.getByRole("button", { name: `Padam Kampung Ujian ${u}` }).click();
    await expect(page.getByRole("cell", { name: `Kampung Ujian ${u}`, exact: true })).toHaveCount(0);
    check();
  });

  test("F05-E1 caption spelling choice is saved", async ({ page }) => {
    const check = guard(page);
    await page.goto("/tetapan");
    await axe(page);
    await page.getByLabel("Ikut sebutan").check();
    await page.getByRole("button", { name: "Simpan" }).click();
    await expect(page.getByRole("status")).toContainText("Tetapan disimpan.");
    await page.reload();
    await expect(page.getByLabel("Ikut sebutan")).toBeChecked();
    await page.getByLabel("Ejaan baku").check();
    await page.getByRole("button", { name: "Simpan" }).click();
    await expect(page.getByRole("status")).toContainText("Tetapan disimpan.");
    check();
  });
});
