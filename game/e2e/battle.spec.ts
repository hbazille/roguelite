import { expect, test } from "@playwright/test";
import starterShip from "../src/data/starterShip.json" with { type: "json" };
import testShip from "../src/data/testShip.json" with { type: "json" };
import { clickEnemy, putShips, startRun } from "./fleet";

test("a run: battle, escape, shipyard, jump, next battle", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const shot = (name: string) => page.screenshot({ path: `e2e/output/battle-${name}.png` });
  // The time gives the seed of the run: always the same enemies and the same chance.
  await page.clock.setFixedTime(1_000_000_003);
  await page.goto("/#/dev");
  await putShips(page, starterShip, testShip, { ...starterShip, components: [] });
  await page.getByRole("link", { name: "Battle" }).click();
  await expect(page.getByRole("option", { name: "Ship 3 (no bridge)" })).toBeDisabled();
  await shot("choice");
  await startRun(page, "Ship 1");
  await expect(page.getByRole("status")).toHaveText("Flying");
  await expect(page.locator(".foe")).toContainText("Enemy");
  await page.waitForTimeout(300);
  await shot("start");

  // Without a target, a weapon refuses to shoot by itself.
  const gun = page.locator(".weapon:not(.off)", { has: page.locator("[aria-label^=Aim]") }).first();
  await gun.getByText("Auto").click();
  await expect(page.locator(".log")).toContainText("Choose a target first");
  await gun.locator("[aria-label^=Aim]").click();
  await expect(page.locator(".aim")).toBeVisible();

  await clickEnemy(page, () => page.locator(".aim").isHidden());
  await expect(page.locator(".aim")).toBeHidden();
  await expect(gun.getByText("Auto")).toHaveAttribute("aria-pressed", "true");
  await page.getByTitle("Twice as fast").click();
  await page.waitForTimeout(5200);
  await shot("fight");

  // The ship jumps away, and stops in the shipyard, where only the storage is free.
  await page.getByRole("button", { name: "Jump away" }).click();
  await expect(page.locator(".escape")).toContainText("Jump in");
  await expect(page.getByRole("alert")).toContainText("Escaped", { timeout: 12_000 });
  await shot("escaped");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator(".stock")).toContainText("of 12 slots");
  await page.waitForTimeout(300);
  await shot("yard");
  await expect(page.getByTitle("Hull of tier 2")).toBeDisabled();

  await page.getByRole("button", { name: "Shop", exact: true }).click();
  const shop = page.getByRole("dialog", { name: "Shop" }), money = shop.locator(".purse b");
  await expect(shop).toBeVisible();
  await page.waitForTimeout(300);
  await shot("shop");
  await shop.getByRole("button", { name: "Buy Missiles" }).click();
  await expect(money).toHaveText("27");
  await expect(shop).toContainText("11 left");
  // A component waits beside the ship, ready to be placed.
  await shop.getByRole("button", { name: / T1$/ }).first().click();
  await expect(money).toHaveText("2");
  await page.keyboard.press("Escape");
  await expect(shop).toBeHidden();
  await expect(page.locator(".stock .spare")).toHaveCount(1);
  await page.mouse.click(660, 430);
  await expect(page.locator(".inspector")).toContainText("Reactor");
  await shot("bought");

  await page.getByRole("button", { name: "Jump", exact: true }).click();
  await expect(page.locator(".top h1")).toHaveText("Jump 2");
  await expect(page.locator(".foe")).toContainText("Enemy");
  await page.waitForTimeout(300);
  await shot("next");
  expect(errors).toEqual([]);
});

test("a rocket asks a tile, then the side it comes from", async ({ page }) => {
  await page.clock.setFixedTime(1_000_000_022);
  await page.goto("/#/dev");
  await putShips(page, testShip);
  await page.getByRole("link", { name: "Battle" }).click();
  await startRun(page, "Ship 1");
  const launcher = page.locator(".weapon", { hasText: "Missile" }).first(), aim = page.locator(".aim");
  await launcher.locator("[aria-label^=Aim]").click();
  await expect(aim).toContainText("choose a tile");
  await clickEnemy(page, async () => (await aim.textContent())!.includes("comes from"));
  await expect(aim).toContainText("comes from");
  const { x, y } = (await page.locator(".scope").boundingBox())!;
  await page.mouse.move(x + 20, y + 250);
  await page.waitForTimeout(200);
  await page.screenshot({ path: "e2e/output/battle-side.png" });
  await page.mouse.click(x + 20, y + 250);
  await expect(aim).toBeHidden();
  await expect(launcher.getByText("Auto")).toHaveAttribute("aria-pressed", "true");
});

test("a run with a generated ship and enemy", async ({ page }) => {
  await page.clock.setFixedTime(1_000_000_022);
  await page.goto("/#/dev/battle");
  const foe = page.locator(".takeoff section").nth(1);
  await page.getByLabel("Ship", { exact: true }).selectOption({ label: "Generated ship" });
  await page.getByLabel("Enemy", { exact: true }).selectOption({ label: "Generated ship" });
  await foe.getByRole("button", { name: "Large" }).click();
  await foe.getByRole("button", { name: "T3" }).click();
  await foe.getByLabel("Style").selectOption("Carrier");
  await expect(foe).toContainText("Carrier");
  await page.screenshot({ path: "e2e/output/battle-setup.png" });
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByRole("status")).toHaveText("Flying");
  await expect(page.locator(".foe")).toContainText("Enemy");
  // Time passes once the images are there.
  await expect(page.locator(".member").first()).not.toContainText("idle");
  await page.waitForTimeout(300);
  await page.screenshot({ path: "e2e/output/battle-random.png" });
});
