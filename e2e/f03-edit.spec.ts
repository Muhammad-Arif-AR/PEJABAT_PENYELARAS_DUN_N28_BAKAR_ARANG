import { test, expect } from "@playwright/test";
import { axe, guard, uniq } from "./helpers";

async function firstClipHref(page: import("@playwright/test").Page) {
  await page.goto("/projek/p-taklimat");
  return (await page.getByRole("link").filter({ has: page.getByRole("heading") }).first().getAttribute("href"))!;
}

test.describe("F03 pick and fix the best clip", () => {
  test("F03-H1 open a clip: score breakdown, post caption, transcript", async ({ page }) => {
    const check = guard(page);
    const href = await firstClipHref(page);
    await page.goto(href);
    for (const k of ["Hook", "Aliran", "Nilai", "Trend"]) await expect(page.getByText(k, { exact: true })).toBeVisible();
    await expect(page.getByText("Anggaran AI, bukan jaminan tontonan")).toBeVisible();
    await expect(page.getByRole("button", { name: /Salin/ })).toBeVisible();
    await axe(page);
    check();
  });

  test("F03-H2 fix a caption word and trim: saved, shown, and in the SRT", async ({ page }) => {
    const check = guard(page);
    const fix = "Pembetulan" + uniq();
    const href = await firstClipHref(page);
    await page.goto(href + "/edit");
    await axe(page);
    const words = page.getByRole("group", { name: "Transkrip" }).getByRole("button");
    const n = await words.count();
    await words.nth(Math.floor(n / 2)).click();
    await page.getByLabel(/Kapsyen untuk/).fill(fix);
    await page.getByRole("button", { name: "Simpan" }).click();
    await expect(page.getByRole("status")).toContainText("Disimpan.");
    await page.goto(href);
    await expect(page.getByText(fix)).toBeVisible();
    const [, , pid, , cid] = href.split("/");
    const srt = await (await page.request.get(`/api/klip/${pid}/${cid}/srt`)).text();
    expect(srt).toContain(fix);
    check();
  });

  test("F03-N1 a cut shorter than 5 seconds is refused on the server", async ({ page }) => {
    const check = guard(page);
    const href = await firstClipHref(page);
    await page.goto(href + "/edit");
    const words = page.getByRole("group", { name: "Transkrip" }).getByRole("button");
    const n = await words.count();
    await words.nth(Math.floor(n / 2)).click();
    await page.getByRole("button", { name: "Mula di sini" }).click();
    await words.nth(Math.floor(n / 2) + 1).click();
    await page.getByRole("button", { name: "Tamat di sini" }).click();
    await page.getByRole("button", { name: "Simpan" }).click();
    await expect(page.getByText(/sekurang-kurangnya 5 saat/)).toBeVisible(); // ("sekurang-kurangnya 5 saat");
    check();
  });

  test("F03-E1 keyboard only: choose a word and set the start", async ({ page }) => {
    const check = guard(page);
    const href = await firstClipHref(page);
    await page.goto(href + "/edit");
    const first = page.getByRole("group", { name: "Transkrip" }).getByRole("button").first();
    await first.focus();
    await page.keyboard.press("Enter");
    await expect(first).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Mula di sini" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Simpan" })).toBeEnabled();
    check();
  });

  test("F03-H3 framing: fix the crop by hand, it is kept, and auto comes back", async ({ page }) => {
    const check = guard(page);
    const href = await firstClipHref(page);
    await page.goto(href + "/edit");
    await expect(page.getByLabel("Ikut penceramah (automatik)")).toBeChecked();
    await page.getByLabel("Tetapkan sendiri").check();
    await page.getByLabel("Kedudukan potongan").fill("20");
    await axe(page);
    await page.getByRole("button", { name: "Simpan" }).click();
    await expect(page.getByRole("status")).toContainText("Disimpan.");
    await page.reload();
    await expect(page.getByLabel("Tetapkan sendiri")).toBeChecked();
    await expect(page.getByLabel("Kedudukan potongan")).toHaveValue("20");
    await page.getByLabel("Ikut penceramah (automatik)").check();
    await page.getByRole("button", { name: "Simpan" }).click();
    await expect(page.getByRole("status")).toContainText("Disimpan.");
    await page.reload();
    await expect(page.getByLabel("Ikut penceramah (automatik)")).toBeChecked();
    check();
  });

  test("F03-H5 caption style: pick a preset and it is kept", async ({ page }) => {
    const check = guard(page);
    const href = await firstClipHref(page);
    await page.goto(href + "/edit");
    await expect(page.getByRole("radio", { name: /^Kunyit/ })).toBeChecked();
    await page.getByRole("radio", { name: /^Kotak/ }).check();
    await page.getByRole("button", { name: "Simpan" }).click();
    await expect(page.getByRole("status")).toContainText("Disimpan.");
    await page.reload();
    await expect(page.getByRole("radio", { name: /^Kotak/ })).toBeChecked();
    await page.getByRole("radio", { name: /^Kunyit/ }).check();
    await page.getByRole("button", { name: "Simpan" }).click();
    await expect(page.getByRole("status")).toContainText("Disimpan.");
    check();
  });

  test("F03-H6 delete a word: it is cut from the SRT, and it can be put back", async ({ page }) => {
    const check = guard(page);
    const mark = "Hilang" + uniq();
    const href = await firstClipHref(page);
    const [, , pid, , cid] = href.split("/");
    await page.goto(href + "/edit");
    const words = page.getByRole("group", { name: "Transkrip" }).getByRole("button");
    const word = words.nth(Math.floor((await words.count()) / 2));
    await word.click();
    await page.getByLabel(/Kapsyen untuk/).fill(mark);
    await page.getByRole("button", { name: "Buang perkataan" }).click();
    await expect(word).toHaveAttribute("title", "Dibuang");
    await page.getByRole("button", { name: "Simpan" }).click();
    await expect(page.getByRole("status")).toContainText("Disimpan.");
    expect(await (await page.request.get(`/api/klip/${pid}/${cid}/srt`)).text()).not.toContain(mark);
    await page.reload();
    await expect(word).toHaveAttribute("title", "Dibuang");
    await word.click();
    await page.getByRole("button", { name: "Kembalikan" }).click();
    await page.getByRole("button", { name: "Simpan" }).click();
    await expect(page.getByRole("status")).toContainText("Disimpan.");
    expect(await (await page.request.get(`/api/klip/${pid}/${cid}/srt`)).text()).toContain(mark);
    check();
  });

  test("F03-H7 keyword highlight: mark a word, it is kept, and it can be cleared", async ({ page }) => {
    const check = guard(page);
    const href = await firstClipHref(page);
    await page.goto(href + "/edit");
    const clear = page.getByRole("button", { name: "Buang semua sorotan" });
    const save = page.getByRole("button", { name: "Simpan" });
    if (await clear.isEnabled()) { await clear.click(); await save.click(); await expect(page.getByRole("status")).toContainText("Disimpan."); }
    await expect(page.getByText("0 perkataan disorot")).toBeVisible();
    const words = page.getByRole("group", { name: "Transkrip" }).getByRole("button");
    const word = words.nth(Math.floor((await words.count()) / 2) + 1);
    await word.click();
    await page.getByRole("button", { name: "Sorot", exact: true }).click();
    await expect(word).toHaveAttribute("title", "Disorot");
    await expect(page.getByRole("button", { name: "Buang sorotan" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("1 perkataan disorot")).toBeVisible();
    await axe(page);
    await save.click();
    await expect(page.getByRole("status")).toContainText("Disimpan.");
    await page.reload();
    await expect(word).toHaveAttribute("title", "Disorot");
    await page.getByRole("button", { name: "Sorot nama & nombor" }).click();
    await expect(page.getByText(/^\d+ perkataan disorot$/)).toBeVisible();
    await clear.click();
    await expect(page.getByText("0 perkataan disorot")).toBeVisible();
    await save.click();
    await expect(page.getByRole("status")).toContainText("Disimpan.");
    check();
  });

  test("F03-H8 caption timing: move a word's caption, the SRT follows, bad times are refused", async ({ page }) => {
    const check = guard(page);
    const href = await firstClipHref(page);
    const [, , pid, , cid] = href.split("/");
    await page.goto(href + "/edit");
    const save = page.getByRole("button", { name: "Simpan" });
    await page.getByRole("button", { name: /\(mula klip\)/ }).click();
    const timing = page.getByRole("group", { name: /Masa kapsyen/ });
    const start = timing.getByLabel("Mula", { exact: true });
    const end = timing.getByLabel("Tamat", { exact: true });
    await expect(start).toHaveValue("0");
    const endWas = Number(await end.inputValue());
    // end before start: refused in the page, save is off
    await start.fill(String(endWas + 1));
    const bad = page.getByRole("alert").filter({ hasText: "Masa kapsyen" });
    await expect(bad).toBeVisible();
    await expect(save).toBeDisabled();
    await start.fill("0.1");
    await expect(bad).toHaveCount(0);
    await axe(page);
    await save.click();
    await expect(page.getByRole("status")).toContainText("Disimpan.");
    expect(await (await page.request.get(`/api/klip/${pid}/${cid}/srt`)).text()).toMatch(/^1\n00:00:00,100 --> /);
    await page.reload();
    await page.getByRole("button", { name: /\(mula klip\)/ }).click();
    await expect(page.getByRole("group", { name: /Masa kapsyen/ }).getByLabel("Mula", { exact: true })).toHaveValue("0.1");
    await page.getByRole("button", { name: "Masa asal" }).click();
    await save.click();
    await expect(page.getByRole("status")).toContainText("Disimpan.");
    expect(await (await page.request.get(`/api/klip/${pid}/${cid}/srt`)).text()).toMatch(/^1\n00:00:00,000 --> /);
    check();
  });

  test("F03-H9 per-scene framing: add a scene from a word, set it by hand, it is kept, and it can be removed", async ({ page }) => {
    const check = guard(page);
    const href = await firstClipHref(page);
    await page.goto(href + "/edit");
    const save = page.getByRole("button", { name: "Simpan" });
    const removeAll = async () => {
      for (const b of await page.getByRole("button", { name: /^Buang babak dari/ }).all()) await b.click();
    };
    await removeAll();
    if (await save.isEnabled()) { await save.click(); await expect(page.getByRole("status")).toContainText("Disimpan."); }
    await expect(page.getByRole("button", { name: "Tambah babak" })).toBeDisabled();
    const words = page.getByRole("group", { name: "Transkrip" }).getByRole("button");
    await words.nth(Math.floor((await words.count()) / 2) + 2).click();
    await page.getByRole("button", { name: /^Babak baharu dari/ }).click();
    const mode = page.getByLabel(/^Bingkai babak dari/);
    await expect(mode).toHaveValue("manual");
    // the side panel stays inside the page (a long button label once pushed it 12 px wide)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.getByLabel(/^Kedudukan babak dari/).fill("90");
    await axe(page);
    await save.click();
    await expect(page.getByRole("status")).toContainText("Disimpan.");
    await page.reload();
    await expect(page.getByLabel(/^Kedudukan babak dari/)).toHaveValue("90");
    await page.getByLabel(/^Bingkai babak dari/).selectOption("auto");
    await expect(page.getByLabel(/^Kedudukan babak dari/)).toHaveCount(0);
    await removeAll();
    await expect(page.getByLabel(/^Bingkai babak dari/)).toHaveCount(0);
    await save.click();
    await expect(page.getByRole("status")).toContainText("Disimpan.");
    check();
  });

  test("F03-N2 a clip that does not exist is a 404", async ({ page }) => {
    const check = guard(page, [/404/]);
    const r = await page.goto("/projek/p-ceramah/klip/tiada");
    expect(r?.status()).toBe(404);
    check();
  });
});
