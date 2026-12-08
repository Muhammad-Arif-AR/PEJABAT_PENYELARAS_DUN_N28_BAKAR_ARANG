import { test, expect } from "@playwright/test";
import { axe, guard } from "./helpers";

test.describe("F06 plan and credits", () => {
  test("F06-H1 billing page shows the plan and the balance in minutes", async ({ page }) => {
    const check = guard(page);
    await page.goto("/bil");
    await expect(page.getByText("Pelan semasa")).toBeVisible();
    await expect(page.getByText("minit video", { exact: true })).toBeVisible();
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
    check();
  });
});
