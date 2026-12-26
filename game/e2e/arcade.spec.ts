import { expect, test } from "@playwright/test";
import testShip from "../src/data/testShip.json" with { type: "json" };
import { putShips } from "./fleet";

test("the arcade mode: from the title to a defeat, then again", async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  // With this seed, the first enemy beats a player who does nothing in 38 seconds.
  await page.clock.setFixedTime(1_000_000_107);
  await page.goto("/");
  // The ships of the shipyard change nothing: everyone starts with the same one.
  await putShips(page, testShip);
  await page.getByRole("button", { name: "Play" }).click();
  const modes = page.getByRole("dialog", { name: "Play" });
  await expect(modes.getByRole("button", { name: "Story" })).toBeDisabled();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "e2e/output/arcade-modes.png" });
  await modes.getByRole("button", { name: "Arcade" }).click();
  await expect(modes).toBeHidden();
  const levels = page.getByRole("dialog", { name: "Arcade" });
  await expect(levels.getByRole("link")).toHaveText([/^Easy/, /^Normal/, /^Hard/]);
  await levels.getByRole("link", { name: "Normal" }).click();
  const defeat = page.getByRole("alertdialog", { name: "Defeat" });
  await expect(page.locator(".top h1")).toHaveText("Jump 1");
  await expect(page.locator(".weapon")).toHaveCount(3);
  await page.getByTitle("Twice as fast").click();
  await expect(defeat).toBeVisible({ timeout: 40_000 });
  await expect(defeat).toContainText("Jump 1. Enemies beaten: 0");
  await expect(defeat.getByRole("link", { name: "Title" })).toHaveAttribute("href", "#/");
  await page.waitForTimeout(400);
  await page.screenshot({ path: "e2e/output/arcade-defeat.png" });
  // A lost ship is lost: the game is forgotten before any click.
  expect(await page.evaluate(() => localStorage.getItem("last-hope.arcade"))).toBeNull();
  await defeat.getByRole("button", { name: "Start again" }).click();
  await expect(defeat).toBeHidden();
  await page.screenshot({ path: "e2e/output/arcade-start.png" });
  await expect(page.locator(".top h1")).toHaveText("Jump 1");
  await expect(page.locator(".weapon")).toHaveCount(3);
  await page.getByRole("link", { name: "Title" }).click();
  await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("each difficulty has its ship and its goods", async ({ page }) => {
  await page.clock.setFixedTime(1_000_000_003);
  for (const [level, scrap, weapons] of [["easy", "40", 4], ["hard", "5", 2]] as const) {
    await page.goto(`/#/arcade/${level}`);
    await expect(page.getByRole("status")).toHaveText("Paused");
    await expect(page.locator(".weapon")).toHaveCount(weapons);
    await expect(page.getByRole("button", { name: scrap, exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Jump away" })).toBeEnabled();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `e2e/output/arcade-${level}.png` });
  }
});

test("a game goes on after the page is closed: at its battle, then in the shipyard", async ({ page }) => {
  await page.clock.setFixedTime(1_000_000_003);
  await page.goto("/");
  const resume = page.getByRole("link", { name: "Resume the arcade game" }), scrap = page.locator(".stock .counters div", { hasText: "Scrap" }).locator("b");
  await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
  await expect(resume).toBeHidden();
  await page.goto("/#/arcade/easy");
  await expect(page.locator(".weapon")).toHaveCount(4);
  // The same battle, not a new game: the time that gives the seed has changed.
  const enemy = await page.locator(".foe .disc").count();
  await page.clock.setFixedTime(1_000_009_999);
  await page.reload();
  await expect(page.locator(".weapon")).toHaveCount(4);
  await expect(page.locator(".foe .disc")).toHaveCount(enemy);
  await page.getByRole("link", { name: "Title" }).click();
  await expect(resume).toContainText("Jump 1. Enemies beaten: 0");
  await resume.click();
  await expect(page.getByRole("status")).toHaveText("Paused");
  await page.getByTitle("Twice as fast").click();
  await page.getByRole("button", { name: "Jump away" }).click();
  await page.getByRole("button", { name: "Continue" }).click({ timeout: 20_000 });

  // What is built and bought is kept too.
  await expect(scrap).toHaveText("40");
  const { x, y, width, height } = (await page.locator(".room").boundingBox())!;
  await page.getByRole("button", { name: "Floor" }).first().click();
  for (let part = .05; part < .5 && await scrap.textContent() === "40"; part += .03) await page.mouse.click(x + width / 2, y + height * part);
  await expect(scrap).not.toHaveText("40");
  await page.getByRole("button", { name: "Shop", exact: true }).click();
  await page.locator(".shop .buy:enabled").first().click();
  await page.keyboard.press("Escape");
  const goods = () => page.locator(".stock").innerText(), before = await goods();
  await page.goto("/");
  await expect(resume).toContainText("Jump 2. Enemies beaten: 0");
  await page.waitForTimeout(400);
  await resume.click();
  await expect(page.getByRole("button", { name: "Jump now" })).toBeVisible();
  expect(await goods()).toBe(before);
  await page.waitForTimeout(400);
  await page.screenshot({ path: "e2e/output/arcade-resumed.png" });
});

test("a game that cannot be read says so, and a new one starts over it", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("last-hope.arcade", JSON.stringify({ level: "easy", stop: { isDocked: true, run: { met: 1, wins: 0 } } })));
  await page.goto("/#/arcade/resume");
  await expect(page.locator(".message")).toContainText("another version");
  await page.goto("/#/arcade/hard");
  await expect(page.locator(".weapon")).toHaveCount(2);
  await page.reload();
  await expect(page.locator(".weapon")).toHaveCount(2);
});

const PLAY = [["en", "Play"], ["fr", "Jouer"]] as const;
for (const [language, play] of PLAY) test(`the title shows its whole menu on a small screen in ${language}`, async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, locale: language, viewport: { width: 1280, height: 720 } });
  // With a game in progress: one more button.
  await page.goto("/#/arcade/hard");
  await page.locator(".top a").click();
  await expect(page.locator(".home a[href$=resume]")).toBeVisible();
  await expect(page.locator(".home > div.panel")).toBeInViewport({ ratio: 1 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `e2e/output/arcade-title-${language}.png` });
  await page.getByRole("button", { name: play }).click();
  await page.getByRole("button", { name: "Arcade" }).click();
  await expect(page.getByRole("dialog", { name: "Arcade" })).toBeInViewport({ ratio: 1 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `e2e/output/arcade-levels-${language}.png` });
  await page.close();
});
