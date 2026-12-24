import { expect, test } from "@playwright/test";
import starterShip from "../src/data/starterShip.json" with { type: "json" };
import testShip from "../src/data/testShip.json" with { type: "json" };
import { putShips } from "./fleet";

test("a run: battle, escape, shipyard, jump, next battle", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const shot = (name: string) => page.screenshot({ path: `e2e/output/battle-${name}.png` });
  // The time gives the seed of the run: always the same enemies and the same chance.
  await page.clock.setFixedTime(1_000_000_022);
  await page.goto("/#/dev");
  await putShips(page, starterShip, testShip, { ...starterShip, components: [] });
  await page.getByRole("link", { name: "Battle" }).click();
  await expect(page.getByRole("button", { name: "Ship 3" })).toBeDisabled();
  await shot("choice");
  await page.getByRole("button", { name: "Ship 1" }).click();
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

  // The ship jumps away, and stops in the shipyard, where only the storage is free.
  await page.getByRole("button", { name: "Jump away" }).click();
  await expect(page.locator(".escape")).toContainText("Jump in");
  await expect(page.getByRole("alert")).toContainText("Escaped", { timeout: 9000 });
  await shot("escaped");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.locator(".stock")).toContainText("of 4 slots");
  await page.waitForTimeout(300);
  await shot("yard");
  await expect(page.getByTitle("Hull of tier 2")).toBeDisabled();

  await page.getByRole("button", { name: "Buy Missiles" }).click();
  await expect(page.locator(".shop")).toContainText("27 money");
  await expect(page.locator(".shop")).toContainText("11 left");
  // A component goes to the storage, ready to be placed.
  await page.locator(".shop").getByRole("button", { name: / T1$/ }).first().click();
  await expect(page.locator(".shop")).toContainText("2 money");
  await expect(page.locator(".stock .spare")).toHaveCount(1);
  await page.mouse.click(660, 430);
  await expect(page.locator(".inspector")).toContainText("Reactor");
  await shot("shop");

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
  await page.getByRole("button", { name: "Ship 1" }).click();
  const launcher = page.locator(".unit", { hasText: "Missile" }).first(), aim = page.locator(".aim");
  await launcher.locator("[aria-label^=Aim]").click();
  await expect(aim).toContainText("choose a tile");
  // The enemy stands on the right: look for one of its tiles.
  for (let x = 1150; x > 800 && !(await aim.textContent())!.includes("comes from"); x -= 25) {
    await page.mouse.click(x, 450);
    await page.waitForTimeout(150);
  }
  await expect(aim).toContainText("comes from");
  await page.mouse.move(1000, 200);
  await page.waitForTimeout(200);
  await page.screenshot({ path: "e2e/output/battle-side.png" });
  await page.mouse.click(1000, 200);
  await expect(aim).toBeHidden();
  await expect(launcher.getByText("Auto")).toHaveAttribute("aria-pressed", "true");
});
