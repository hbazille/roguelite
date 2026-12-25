import { expect, test } from "@playwright/test";
import testShip from "../src/data/testShip.json" with { type: "json" };
import { putShips } from "./fleet";

test("the arcade mode: from the title to a defeat, again, then back to the title", async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  // With this seed, the first enemy beats a player who does nothing in 14 seconds.
  await page.clock.setFixedTime(1_000_000_051);
  await page.goto("/");
  // The ships of the shipyard change nothing: everyone starts with the same one.
  await putShips(page, testShip);
  await page.getByRole("link", { name: "Arcade" }).click();
  const defeat = page.getByRole("alertdialog", { name: "Defeat" });
  const lose = async () => {
    await expect(page.locator(".top h1")).toHaveText("Jump 1");
    await expect(page.locator(".weapon")).toHaveCount(2);
    await page.getByTitle("Twice as fast").click();
    await expect(defeat).toBeVisible({ timeout: 20_000 });
    await expect(defeat).toContainText("Jump 1. Enemies beaten: 0");
  };
  await lose();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "e2e/output/arcade-defeat.png" });
  await defeat.getByRole("button", { name: "Start again" }).click();
  await expect(defeat).toBeHidden();
  await page.screenshot({ path: "e2e/output/arcade-start.png" });
  await lose();
  await defeat.getByRole("link", { name: "Title" }).click();
  await expect(page.getByRole("link", { name: "Arcade" })).toBeVisible();
  expect(errors).toEqual([]);
});

for (const language of ["en", "fr"]) test(`the title shows its whole menu on a small screen in ${language}`, async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, locale: language, viewport: { width: 1280, height: 720 } });
  await page.goto("/");
  await expect(page.locator(".home > div.panel")).toBeInViewport({ ratio: 1 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `e2e/output/arcade-title-${language}.png` });
  await page.close();
});
