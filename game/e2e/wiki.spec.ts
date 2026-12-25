import { expect, type Page, test } from "@playwright/test";

/** What goes out of the page: only the menu and the page scroll, and only down. */
const isCut = (page: Page) => page.evaluate(() =>
  [...document.querySelectorAll<HTMLElement>(".wiki .page, .wiki nav, .wiki article *")].filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1)
    .map((e) => `${e.tagName} ${e.textContent!.slice(0, 40)}`));

const CASES = [[1280, 720, "en", "Rules"], [1920, 1080, "fr", "Règles"], [1280, 720, "fr", "Règles"]] as const;
for (const [width, height, language, name] of CASES) test(`every page of the rules at ${width}x${height} in ${language}`, async ({ browser, baseURL }) => {
  test.setTimeout(90_000);
  const page = await browser.newPage({ baseURL, locale: language, viewport: { width, height } }), errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/");
  await page.getByRole("link", { name, exact: true }).click();
  const entries = page.locator(".wiki nav button"), title = page.locator(".wiki h1").last();
  await expect(title).toBeVisible({ timeout: 20_000 });
  const count = await entries.count();
  expect(count).toBe(22);
  // So high that each page is whole in its picture.
  await page.setViewportSize({ width, height: 1800 });
  for (let i = 0; i < count; i++) {
    await entries.nth(i).click();
    await expect(title).toHaveText((await entries.nth(i).textContent())!, { timeout: 10_000 });
    expect(await isCut(page), await title.textContent() ?? "").toEqual([]);
    await page.locator(".wiki article").screenshot({ path: `e2e/output/wiki-${i}-${width}-${language}.png` });
  }
  await page.setViewportSize({ width, height });
  await entries.nth(8).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `e2e/output/wiki-${width}-${language}.png` });
  expect(errors).toEqual([]);
  await page.close();
});

test("a page leads to others, its address opens it, and the way back leads to the title", async ({ page }) => {
  await page.goto("/#/rules/weapon_rocket");
  const title = page.locator(".wiki h1").last();
  await expect(title).toHaveText("Missile Launcher", { timeout: 20_000 });
  await page.locator(".see").getByRole("button", { name: "Drone Bay" }).click();
  await expect(title).toHaveText("Drone Bay");
  await expect(page).toHaveURL(/#\/rules\/weapon_drone_bay$/);
  await expect(page.locator(".wiki nav [aria-current]")).toHaveText("Drone Bay");
  await page.getByRole("link", { name: "Title" }).click();
  await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
});
