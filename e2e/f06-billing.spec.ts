import { test, expect } from "@playwright/test";
import { axe, guard } from "./helpers";

test.describe("F06 plan and credits", () => {
  test("F06-H1 billing page shows the plan and the balance in minutes", async ({ page }) => {
    const check = guard(page);
    await page.goto("/bil");
    await expect(page.getByText("Pelan semasa")).toBeVisible();
    await expect(page.getByText("minit video", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Pro", exact: true }).first()).toBeVisible();
    await axe(page);
    check();
  });

  test("F06-N1 billing API refuses without Stripe configured", async ({ request }) => {
    const r = await request.post("/api/billing/checkout", { data: { price: "starter-month" } });
    expect([401, 503]).toContain(r.status());
  });
});

test.describe("Landing", () => {
  test("L-H1 landing page renders and leads to a new project", async ({ page }) => {
    const check = guard(page);
    await page.goto("/");
    await axe(page);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    for (const h of ["Cara ia berfungsi", "Dibina untuk Bahasa Melayu", "Harga", "Soalan lazim"]) {
      await expect(page.getByRole("heading", { name: h, exact: true })).toBeVisible();
    }
    await expect(page.getByText("RM39")).toBeVisible();
    await page.getByText("Setepat mana kapsyen Bahasa Melayu?").click();
    await expect(page.getByText(/akan menerbitkan angkanya/)).toBeVisible();
    check();
  });

  test("L-H2 privacy and terms pages are public and accessible", async ({ page }) => {
    const check = guard(page);
    for (const [link, heading] of [["Privasi", "Dasar privasi"], ["Terma", "Terma perkhidmatan"]]) {
      await page.goto("/");
      await page.getByRole("link", { name: link }).click();
      await expect(page.getByRole("heading", { name: heading })).toBeVisible();
      await axe(page);
    }
    check();
  });
});
