import { expect, type Page, test } from "@playwright/test";
import starterShip from "../src/data/starterShip.json" with { type: "json" };
import testShip from "../src/data/testShip.json" with { type: "json" };
import { putShips, startRun } from "./fleet";

const PANELS = ".takeoff > .plate, .top, .side, .foe, .systems, .parts-panel, .panels, .dock .plate, .aside > *";

/** What goes out of the screen, out of its own panel, or over another panel. */
const misplaced = (page: Page) => page.evaluate((selector) => {
  const wrong: string[] = [], shown = [...document.querySelectorAll<HTMLElement>(selector)].filter((e) => e.offsetWidth);
  const boxes = shown.map((e) => ({ name: e.className, box: e.getBoundingClientRect() }));
  for (const { name, box: { left, top, right, bottom } } of boxes) {
    if (left < 0 || top < 0 || right > innerWidth || bottom > innerHeight) wrong.push(`${name}: out of the screen`);
  }
  boxes.forEach(({ name, box: a }, i) => boxes.slice(i + 1).forEach(({ name: other, box: b }) => {
    if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) wrong.push(`${name} over ${other}`);
  }));
  shown.forEach((panel, i) => {
    const { name, box } = boxes[i]!;
    for (const e of panel.querySelectorAll<HTMLElement>("*:not(.scope *, svg *, .menu-box *, .cards *, .scroll *)")) {
      const { left, right, top, bottom, width } = e.getBoundingClientRect(), text = `${name} > ${e.className || e.tagName} ${e.textContent}`;
      if (width && (left < box.left - 1 || right > box.right + 1 || top < box.top - 1 || bottom > box.bottom + 1)) wrong.push(`${text}: out of its panel`);
      if (!e.children.length && e.clientWidth && e.scrollWidth > e.clientWidth + 1) wrong.push(`${text}: cut`);
    }
  });
  return wrong;
}, PANELS);

for (const [width, height] of [[1280, 720], [1920, 1080]] as const) test(`every panel has its place at ${width}x${height}`, async ({ page }) => {
  const check = async (name: string) => {
    await page.waitForTimeout(400);
    await page.screenshot({ path: `e2e/output/layout-${name}-${width}.png` });
    expect(await misplaced(page), name).toEqual([]);
  };
  // The jump alone takes fifteen seconds.
  test.setTimeout(60_000);
  await page.setViewportSize({ width, height });
  await page.clock.setFixedTime(1_000_000_003);
  await page.goto("/#/dev");
  await putShips(page, testShip, starterShip);
  await page.goto("/#/dev/ship");
  await expect(page.locator(".card").first()).toBeVisible();
  await check("shipyard");
  await page.goto("/#/dev/test");
  await expect(page.getByRole("status")).toHaveText("Flying");
  await check("test");
  await page.goto("/#/dev/battle");
  const choice = (await page.locator(".takeoff .plate").boundingBox())!;
  expect(Math.abs(choice.x + choice.width / 2 - width / 2), "the choice of the ship is in the middle").toBeLessThan(2);
  expect(Math.abs(choice.y + choice.height / 2 - height / 2), "the choice of the ship is in the middle").toBeLessThan(2);
  await page.getByLabel("Ship", { exact: true }).selectOption({ label: "Generated ship" });
  await page.getByLabel("Enemy", { exact: true }).selectOption({ label: "Generated ship" });
  await check("setup");
  await page.getByLabel("Enemy", { exact: true }).selectOption({ label: "As in a run" });
  await startRun(page, "Ship 1");
  await page.locator(".weapon [aria-label^=Aim]").first().click();
  await check("large");
  await page.goto("/#/dev");
  await page.goto("/#/dev/battle");
  await startRun(page, "Ship 2");
  await page.getByRole("button", { name: "Jump away" }).click();
  await check("battle");
  await page.getByRole("button", { name: "Continue" }).click({ timeout: 20_000 });
  await expect(page.locator(".stock")).toBeVisible();
  await check("trip");
  await page.getByRole("button", { name: "Shop", exact: true }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `e2e/output/layout-shop-${width}.png` });
  const shop = (await page.locator(".shop").boundingBox())!, body = page.locator(".shop .body");
  expect(shop.y >= 0 && shop.y + shop.height <= height, "the shop is on the screen").toBe(true);
  expect(await body.evaluate((e) => e.scrollHeight <= e.clientHeight + 1), "the shop shows everything").toBe(true);
});
