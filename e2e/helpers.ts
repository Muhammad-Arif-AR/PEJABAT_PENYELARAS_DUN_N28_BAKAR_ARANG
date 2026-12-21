import { expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Demo data lives as long as the server, so text a test creates gets a per-test suffix.
export const uniq = () => Math.random().toString(36).slice(2, 7);

// Every spec: no console errors, no 5xx. Some cases expect a 404 and list it.
export function guard(page: Page, allow: RegExp[] = []) {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" && !allow.some((r) => r.test(m.text()))) problems.push(`console: ${m.text()}`);
  });
  page.on("response", (r) => {
    if (r.status() >= 500) problems.push(`${r.status()} ${r.url()}`);
  });
  return () => expect(problems).toEqual([]);
}

export async function axe(page: Page) {
  const r = await new AxeBuilder({ page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]["page"] }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

export async function balance(page: Page): Promise<number> {
  const t = await page.getByText(/\d+ kredit/).first().innerText();
  return Number(t.match(/(\d+)/)![1]);
}

// Start a project from a direct link with a typed duration (demo mode cannot read remote files).
export async function newProjectFromLink(page: Page, title: string, minutes: number) {
  await page.goto("/projek/baharu?pautan=" + encodeURIComponent("https://contoh.test/rakaman.mp4"));
  await page.getByLabel("Tempoh video (minit)").fill(String(minutes));
  await page.getByLabel("Tajuk projek").fill(title);
  await page.getByRole("button", { name: "Jana klip" }).click();
}

export async function waitForClips(page: Page) {
  for (let i = 0; i < 30; i++) {
    if (await page.getByText(/klip daripada video/).count()) return;
    await page.waitForTimeout(1000);
    await page.reload();
  }
  throw new Error("clips never appeared");
}
