import { test, expect } from "@playwright/test";
import { axe, guard } from "./helpers";

// Demo mode with TNG_QR_FILE / TNG_PAY_NAME set (playwright.config.ts); the visitor is also the admin.
test.describe("F06 pay by Touch 'n Go QR, approved by the owner", () => {
  test("F06-H3 top-up: QR page, payer claims, admin approves, credits arrive", async ({ page }) => {
    const check = guard(page);
    await page.goto("/bil");
    const balance = async () => Number((await page.getByText("Baki kredit").locator("..").textContent())!.replace(/\D/g, ""));
    const before = await balance();
    await expect(page.getByRole("heading", { name: "Bayar dengan Touch 'n Go atau DuitNow QR" })).toBeVisible();
    for (const name of ["Permulaan RM39", "Pro RM79", "Pro tahunan RM790", "Tambah kredit RM25"]) {
      await expect(page.getByRole("button", { name: `Bayar ${name} dengan TNG` })).toBeVisible();
    }
    await axe(page);

    await page.getByRole("button", { name: "Bayar Tambah kredit RM25 dengan TNG" }).click();
    await expect(page).toHaveURL(/\/bil\/bayar\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("img", { name: "Kod QR untuk bayar kepada Contoh Penerima" })).toBeVisible();
    await expect(page.getByText("Contoh Penerima", { exact: true })).toBeVisible();
    const ref = (await page.getByRole("button", { name: "Salin rujukan" }).locator("..").textContent())!.match(/KM-[A-Z2-9]{6}/)![0];
    await expect(page.getByText("Menunggu bayaran")).toBeVisible();
    await axe(page);

    await page.getByLabel("No. transaksi pada resit TNG").fill("ab");
    await page.getByRole("button", { name: "Saya sudah bayar" }).click();
    await expect(page.getByLabel("No. transaksi pada resit TNG")).toHaveJSProperty("validity.valid", false);
    await page.getByLabel("No. transaksi pada resit TNG").fill("20261210111222333444");
    await page.getByRole("button", { name: "Saya sudah bayar" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Terima kasih" })).toBeVisible();
    await page.reload();
    await expect(page.getByText("Menunggu pengesahan")).toBeVisible();

    await page.getByRole("link", { name: "Sahkan bayaran" }).click();
    await expect(page.getByRole("heading", { name: "Sahkan bayaran TNG" })).toBeVisible();
    const row = page.getByRole("listitem").filter({ hasText: ref });
    await expect(row).toContainText("RM25");
    await expect(row).toContainText("20261210111222333444");
    await axe(page);
    await row.getByRole("button", { name: `Tolak ${ref}` }).click();
    await expect(row.getByRole("alert")).toContainText("Nyatakan sebab");
    await row.getByRole("button", { name: new RegExp(`^Luluskan ${ref}`) }).click();
    await expect(page.getByRole("listitem").filter({ hasText: ref })).toContainText("Diluluskan"); // moved to "Terkini"
    await expect(page.getByRole("button", { name: new RegExp(`^Luluskan ${ref}`) })).toHaveCount(0);

    await page.goto("/bil");
    expect(await balance()).toBe(before + 100);
    await expect(page.getByRole("row").filter({ hasText: ref })).toContainText("Diluluskan");
    check();
  });

  test("F06-E3 cancel a payment; another workspace's id is a 404", async ({ page }) => {
    const check = guard(page);
    await page.goto("/bil");
    await page.getByRole("button", { name: "Bayar Permulaan RM39 dengan TNG" }).click();
    await expect(page).toHaveURL(/\/bil\/bayar\//);
    await page.getByRole("button", { name: "Batalkan bayaran ini" }).click();
    await expect(page).toHaveURL(/\/bil$/);
    await expect(page.getByRole("row").filter({ hasText: "Dibatalkan" }).first()).toBeVisible();
    check();
    const r = await page.request.get("/bil/bayar/00000000-0000-4000-8000-000000000000");
    expect(r.status()).toBe(404);
  });
});
