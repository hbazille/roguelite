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

const PLAY = [["en", "Play"], ["fr", "Jouer"]] as const;
for (const [language, play] of PLAY) test(`the title shows its whole menu on a small screen in ${language}`, async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, locale: language, viewport: { width: 1280, height: 720 } });
  await page.goto("/");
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
