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
  await page.clock.setFixedTime(1_000_000_007);
  await page.goto("/#/dev");
  await putShips(page, starterShip, testShip, { ...starterShip, components: [] });
  await page.getByRole("link", { name: "Battle" }).click();
  await expect(page.getByRole("option", { name: "Ship 3 (no bridge)" })).toBeDisabled();
  await shot("choice");
  await startRun(page, "Ship 1");
  await expect(page.getByRole("status")).toHaveText("Paused");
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
  const ending = page.getByRole("alertdialog", { name: "Escaped" });
  await expect(ending).toBeVisible({ timeout: 12_000 });
  await shot("escaped");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator(".stock")).toContainText("of 16 slots");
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
  // A component goes to the reserve: its button says how many there are.
  await shop.getByRole("button", { name: / T1$/ }).first().click();
  await expect(money).toHaveText("2");
  await page.keyboard.press("Escape");
  await expect(shop).toBeHidden();
  const reserve = page.getByRole("dialog", { name: "Reserve" });
  await page.getByRole("button", { name: "Reserve 1" }).click();
  await page.waitForTimeout(300);
  await shot("reserve");
  // Placed: it is in hand, over the ship. Escape gives it back.
  await reserve.getByRole("button", { name: /^Place / }).click();
  await expect(reserve).toBeHidden();
  await expect(page.locator(".inspector")).toContainText("In hand");
  await page.keyboard.press("Escape");
  await page.mouse.click(770, 410);
  await expect(page.locator(".inspector")).toContainText("Reactor");
  await shot("bought");

  // What is left in the reserve would be lost: the jump asks first.
  await page.getByRole("button", { name: "Jump now" }).click();
  await expect(reserve).toBeVisible();
  await reserve.getByRole("button", { name: "Jump without them" }).click();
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
  // Four arrows around the enemy: nothing is chosen yet.
  const side = page.getByRole("button", { name: "From the left" });
  await expect(page.locator(".from")).toHaveCount(4);
  await expect(page.locator(".from[aria-pressed=true]")).toHaveCount(0);
  await page.screenshot({ path: "e2e/output/battle-sides.png" });
  await side.hover();
  await expect(side).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: "e2e/output/battle-side.png" });
  await side.click();
  await expect(aim).toBeHidden();
  await expect(launcher.getByText("Auto")).toHaveAttribute("aria-pressed", "true");
});

test("a victory gives a reward to choose, before the shipyard", async ({ page }) => {
  test.setTimeout(60_000);
  await page.clock.setFixedTime(1_000_000_015);
  await page.goto("/#/dev");
  // Lasers alone, so that they have all the energy.
  const others = ["weapon_ion", "weapon_rocket", "weapon_drone", "nerve_hacking", "life_infirmary", "life_extinguisher"];
  await putShips(page, { ...testShip, components: testShip.components.filter((c) => !others.some((o) => c.id.startsWith(o))) });
  await page.getByRole("link", { name: "Battle" }).click();
  await startRun(page, "Ship 1");
  const guns = page.locator(".weapon:not(.off) [aria-label^=Aim]"), aim = page.locator(".aim");
  const { x, y, width, height } = (await page.locator(".scope").boundingBox())!;
  for (const gun of await guns.all()) {
    await gun.click();
    await expect(aim).toBeVisible();
    // In the middle, where its crew works, once the enemy is drawn. Not on the reactor: nothing would be left.
    await expect(async () => {
      await page.mouse.click(x + width / 2 + 12, y + height * .55);
      await expect(aim).toBeHidden({ timeout: 300 });
    }).toPass();
  }
  await page.getByTitle("Twice as fast").click();
  const victory = page.getByRole("alertdialog", { name: "Victory" });
  await expect(victory).toBeVisible({ timeout: 40_000 });
  // Scrap, and every whole component of the enemy.
  expect(await page.locator(".rewards button").count()).toBeGreaterThan(4);
  // Neither a key of the battle nor Escape chooses for the player.
  await page.keyboard.press("Space");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(800);
  // Everything to compare is on a small screen too.
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.locator(".rewards button").nth(1).hover();
  await page.waitForTimeout(300);
  await expect(page.getByRole("alertdialog")).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: "e2e/output/battle-reward.png" });
  await expect(victory).toBeVisible();
  // The window makes way for the ship, and comes back.
  await victory.getByRole("button", { name: "See my ship" }).click();
  await expect(page.locator(".rewards")).toBeHidden();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "e2e/output/battle-reward-ship.png" });
  await victory.getByRole("button", { name: "Back to the rewards" }).click();
  await expect(page.locator(".rewards")).toBeVisible();
  const card = victory.getByRole("button", { name: / T\d$/ }).first(), name = (await card.getAttribute("aria-label"))!.replace("Take ", "");
  await card.click();
  await expect(page.locator(".stock")).toContainText(name);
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
  await expect(page.getByRole("status")).toHaveText("Paused");
  await expect(page.locator(".foe")).toContainText("Enemy");
  // Time waits for the player.
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.locator(".member").first()).not.toContainText("idle");
  await page.waitForTimeout(300);
  await page.screenshot({ path: "e2e/output/battle-random.png" });
});
