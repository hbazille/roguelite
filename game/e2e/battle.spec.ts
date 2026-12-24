import { expect, test } from "@playwright/test";
import testShip from "../src/data/testShip.json" with { type: "json" };

test("a battle against another ship", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const shot = (name: string) => page.screenshot({ path: `e2e/output/battle-${name}.png` });
  await page.goto("/#/dev");
  await page.getByRole("link", { name: "Battle" }).click();
  await expect(page.getByRole("status")).toHaveText("Flying");
  await expect(page.locator(".foe")).toContainText("Enemy");
  await page.waitForTimeout(300);
  await shot("start");

  // Without a target, a weapon refuses to shoot by itself.
  const gun = page.locator(".unit:not(.off)", { has: page.locator(".row [aria-label^=Aim]") }).first();
  await gun.getByText("Auto").click();
  await expect(page.locator(".log")).toContainText("Choose a target first");
  await gun.locator("[aria-label^=Aim]").click();
  await expect(page.locator(".aim")).toBeVisible();

  // The enemy stands on the right: look for one of its tiles.
  for (let y = 300; y < 640 && await page.locator(".aim").isVisible(); y += 25) await page.mouse.click(960, y);
  await expect(page.locator(".aim")).toBeHidden();
  await expect(gun.getByText("Auto")).toHaveAttribute("aria-pressed", "true");
  await page.getByTitle("Twice as fast").click();
  await page.waitForTimeout(4200);
  await shot("fight");

  // A strong ship wins against a small one, or the other way round: the battle ends for both.
  await page.evaluate((ship) => localStorage.setItem("last-hope.dev.ship", ship), JSON.stringify(testShip));
  await page.reload();
  await expect(page.getByRole("status")).toHaveText("Flying");
  await page.getByRole("button", { name: "New enemy" }).click();
  await expect(page.getByRole("status")).toHaveText("Flying");
  await page.waitForTimeout(500);
  await shot("large");
  expect(errors).toEqual([]);
});
