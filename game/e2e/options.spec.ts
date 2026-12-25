import { expect, test } from "@playwright/test";
import testShip from "../src/data/testShip.json" with { type: "json" };
import { putShips } from "./fleet";

test("the options change the language and reset the ships", async ({ page }) => {
  await page.goto("/");
  await putShips(page, testShip, testShip);
  await page.getByRole("button", { name: "Options" }).click();
  const options = page.getByRole("dialog", { name: "Options" });
  await expect(options).toBeVisible();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "e2e/output/options.png" });
  await options.getByRole("button", { name: "Français" }).click();
  await expect(page.getByRole("link", { name: "Développement" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");

  // A second click confirms: Cancel keeps the ships.
  const ships = () => page.evaluate(() => localStorage.getItem("last-hope.dev.fleet"));
  await page.getByRole("button", { name: "Options" }).click();
  await options.getByRole("button", { name: "Réinitialiser" }).click();
  await options.getByRole("button", { name: "Annuler" }).click();
  expect(await ships()).not.toBeNull();
  await options.getByRole("button", { name: "Réinitialiser" }).click();
  await page.screenshot({ path: "e2e/output/options-reset.png" });
  await options.getByRole("button", { name: "Supprimer" }).click();
  await expect(options).toContainText("C'est fait");
  expect(await ships()).toBeNull();
  await page.keyboard.press("Escape");
  await expect(options).toBeHidden();
  await page.goto("/#/dev/ship");
  await expect(page.locator(".fleet select option")).toHaveText(["Vaisseau de départ"]);
});

test("Quit asks the launcher to close the window, and says goodbye without it", async ({ page }) => {
  let isAsked = false;
  await page.addInitScript(() => { window.close = () => {}; });
  await page.goto("/");
  await page.getByRole("button", { name: "Quit" }).click();
  await expect(page.getByRole("dialog", { name: "See you soon" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.route("**/quit", (route) => {
    isAsked = true;
    return route.fulfill({ status: 200 });
  });
  await page.getByRole("button", { name: "Quit" }).click();
  await expect.poll(() => isAsked).toBe(true);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
