import { expect, type Page, test } from "@playwright/test";
import starterShip from "../src/data/starterShip.json" with { type: "json" };
import testShip from "../src/data/testShip.json" with { type: "json" };
import tutorial from "../src/data/tutorial.json" with { type: "json" };
import fr from "../src/text/fr.json" with { type: "json" };
import { putShips } from "./fleet";

const PANELS = ".guide, .takeoff > .plate, .top, .side, .foe, .systems, .parts-panel, .panels, .dock .plate, .aside > *";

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
      // The words themselves: on a badge, they must not touch its edges.
      const words = document.createRange(), isBadge = getComputedStyle(e).backgroundColor !== "rgba(0, 0, 0, 0)";
      words.selectNodeContents(e);
      if (e.textContent && !e.children.length && width && isBadge && words.getBoundingClientRect().width > width - 3) wrong.push(`${text}: too tight`);
      if (!e.children.length && e.clientWidth && e.scrollWidth > e.clientWidth + 1) wrong.push(`${text}: cut`);
    }
  });
  return wrong;
}, PANELS);

/** Each screen size, in each language: French is longer. */
const CASES = [[1280, 720, "en"], [1920, 1080, "en"], [1280, 720, "fr"], [1920, 1080, "fr"]] as const;

for (const [width, height, language] of CASES) test(`every panel has its place at ${width}x${height} in ${language}`, async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, locale: language }), say = (text: keyof typeof fr) => language === "fr" ? fr[text] : text;
  const start = async (ship: string) => {
    await page.getByLabel(say("Ship"), { exact: true }).selectOption({ label: ship });
    await page.getByRole("button", { name: say("Start") }).click();
  };
  const check = async (name: string) => {
    await page.waitForTimeout(400);
    await page.screenshot({ path: `e2e/output/layout-${name}-${width}-${language}.png` });
    expect(await misplaced(page), name).toEqual([]);
  };
  // The jump alone takes fifteen seconds.
  test.setTimeout(60_000);
  await page.setViewportSize({ width, height });
  await page.clock.setFixedTime(1_000_000_003);
  await page.goto("/#/dev");
  await putShips(page, testShip, starterShip);
  await page.goto("/#/dev/ship");
  // Its pictures take longer while all the tests start together.
  await expect(page.locator(".card").first()).toBeVisible({ timeout: 20_000 });
  await check("shipyard");
  await page.goto("/#/dev/test");
  await expect(page.getByRole("status")).toHaveText(say("Flying"));
  await check("test");
  await page.goto("/#/dev/battle");
  const choice = (await page.locator(".takeoff .plate").boundingBox())!;
  expect(Math.abs(choice.x + choice.width / 2 - width / 2), "the choice of the ship is in the middle").toBeLessThan(2);
  expect(Math.abs(choice.y + choice.height / 2 - height / 2), "the choice of the ship is in the middle").toBeLessThan(2);
  await page.getByLabel(say("Ship"), { exact: true }).selectOption({ label: say("Generated ship") });
  await page.getByLabel(say("Enemy"), { exact: true }).selectOption({ label: say("Generated ship") });
  await check("setup");
  await page.getByLabel(say("Enemy"), { exact: true }).selectOption({ label: say("As in a run") });
  await start("Ship 1");
  await page.locator(".weapon .aim-at").first().click();
  await check("large");
  // As far as the line between the ships goes, on both sides.
  const line = page.getByRole("separator"), foe = page.locator(".foe"), share = async () => (await foe.boundingBox())!.width / width;
  const drag = async (to: number) => {
    const box = (await line.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(to, height / 2, { steps: 5 });
    await page.mouse.up();
  };
  await drag(10);
  expect(await share()).toBeCloseTo(.6, 2);
  await check("enemy-wide");
  await line.hover();
  await page.screenshot({ path: `e2e/output/layout-line-${width}-${language}.png` });
  await drag(width - 10);
  expect(await share()).toBeCloseTo(.25, 2);
  await check("enemy-narrow");
  // The next battle keeps it.
  await page.reload();
  await start("Ship 1");
  expect(await share()).toBeCloseTo(.25, 2);
  await line.dblclick();
  expect(await share()).toBeCloseTo(.4, 2);
  await page.goto("/#/dev");
  await page.goto("/#/dev/battle");
  await start("Ship 2");
  await page.getByRole("button", { name: say("Jump away") }).click();
  await page.getByRole("button", { name: say("Pause") }).click();
  await check("battle");
  await page.getByRole("button", { name: say("Continue") }).click({ timeout: 20_000 });
  await expect(page.locator(".stock")).toBeVisible();
  await check("trip");
  await page.getByRole("button", { name: say("Shop"), exact: true }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `e2e/output/layout-shop-${width}-${language}.png` });
  const shop = (await page.locator(".shop").boundingBox())!, body = page.locator(".shop .body");
  expect(shop.y >= 0 && shop.y + shop.height <= height, "the shop is on the screen").toBe(true);
  expect(await body.evaluate((e) => e.scrollHeight <= e.clientHeight + 1), "the shop shows everything").toBe(true);
  await page.close();
});

for (const [width, height, language] of CASES) test(`every lesson has its place at ${width}x${height} in ${language}`, async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, locale: language, viewport: { width, height } });
  test.setTimeout(60_000);
  await page.goto("/#/tutorial");
  await expect(page.locator(".chapter").last()).toBeInViewport({ ratio: 1 });
  for (const id of Object.keys(tutorial.lessons)) {
    await page.goto(`/#/tutorial/${id}`);
    const briefing = page.locator(".briefing");
    await expect(briefing).toBeInViewport({ ratio: 1 });
    const box = (await briefing.boundingBox())!;
    expect([box.x + box.width / 2 - width / 2, box.y + box.height / 2 - height / 2].every((off) => Math.abs(off) < 2), "in the middle").toBe(true);
    await page.screenshot({ path: `e2e/output/layout-briefing-${id}-${width}-${language}.png` });
    await briefing.getByRole("button").click();
    await expect(page.locator(".guide p")).not.toBeEmpty();
    await page.waitForTimeout(400);
    await page.screenshot({ path: `e2e/output/layout-lesson-${id}-${width}-${language}.png` });
    expect(await misplaced(page), id).toEqual([]);
  }
  await page.close();
});
