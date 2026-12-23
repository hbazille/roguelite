import { expect, type Page, test } from "@playwright/test";
import type { Ship } from "../src/sim/ship";
import boxShip from "../tests/boxShip.json" with { type: "json" };

/** Middle of a tile on the screen, when the box ship is in the middle of a 1440x900 view. */
const at = (x: number, y: number): [number, number] => [750 + (x + .5 - 13.5) * 680 / 11, 430 + (y + .5 - 9) * 680 / 11];
const saved = (page: Page): Promise<Ship> => page.evaluate(() => JSON.parse(localStorage.getItem("last-hope.dev.ship") ?? "null"));
const shot = (page: Page, name: string) => page.waitForTimeout(250).then(() => page.screenshot({ path: `e2e/output/ship-${name}.png` }));

test("build a ship by hand", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/#/dev/ship");
  const status = page.getByRole("status"), { mouse, keyboard } = page;
  await expect(page.locator(".card").first()).toBeVisible();
  await expect(status).toHaveText("Ready to fly");
  await shot(page, "start");

  // The test works on a plain rectangle, whose places are easy to know.
  await page.evaluate((ship) => localStorage.setItem("last-hope.dev.ship", ship), JSON.stringify(boxShip));
  await page.reload();
  await expect(page.locator(".card").first()).toBeVisible();
  await expect(page.locator(".family")).toHaveCount(8);
  await expect(page.locator(".kind:visible")).toHaveCount(4);
  await expect(status).toHaveText("Ready to fly");
  await shot(page, "box");

  // Drag a battery from the panel to the ship.
  await page.getByRole("button", { name: "Power", exact: true }).click();
  await page.getByRole("button", { name: "Battery", exact: true }).click();
  const card = page.getByRole("button", { name: "Battery V1 T1" });
  await card.hover();
  await mouse.down();
  await mouse.move(...at(12, 8), { steps: 8 });
  await shot(page, "refused");
  await expect(page.locator(".tip")).toHaveText("On another machine");
  await mouse.move(...at(14, 9), { steps: 4 });
  await expect(page.locator(".tip")).toBeHidden();
  await mouse.up();
  await expect.poll(async () => (await saved(page))?.components.length).toBe(8);
  await expect(page.getByRole("heading", { name: "Battery" })).toBeVisible();
  await shot(page, "placed");

  // Move it by dragging, then to a wrong place: it goes back.
  await mouse.move(...at(14, 9));
  await mouse.down();
  await mouse.move(...at(13, 9), { steps: 6 });
  await mouse.up();
  await expect.poll(async () => (await saved(page)).components.at(-1)!.position).toEqual([13, 9]);
  await mouse.down();
  await mouse.move(...at(12, 8), { steps: 6 });
  await mouse.up();
  await expect(page.getByRole("heading", { name: "Battery" })).toBeVisible();
  expect((await saved(page)).components.at(-1)!.position).toEqual([13, 9]);

  // Floor, in one drag and one undo.
  await keyboard.press("f");
  await mouse.move(...at(16, 7));
  await shot(page, "floor");
  await mouse.down();
  await mouse.move(...at(18, 7), { steps: 2 });
  await mouse.move(...at(18, 9), { steps: 2 });
  await mouse.up();
  await expect.poll(async () => (await saved(page)).tiles.length).toBe(35);
  await keyboard.press("Control+z");
  await expect.poll(async () => (await saved(page)).tiles.length).toBe(30);
  await keyboard.press("Control+y");
  await expect.poll(async () => (await saved(page)).tiles.length).toBe(35);

  // A gun that looks to the right, at the end of the new wing.
  await keyboard.press("2");
  await page.getByRole("button", { name: "Weapons", exact: true }).click();
  await page.getByRole("button", { name: "Laser", exact: true }).click();
  await page.getByRole("button", { name: "Laser V1 T2" }).click();
  await keyboard.press("r");
  await mouse.move(...at(18.6, 8.1));
  await shot(page, "gun");
  await mouse.click(...at(18.6, 8.1));
  await expect.poll(async () => (await saved(page)).components.at(-1)).toMatchObject({ id: "weapon_laser_v1_t2", rotation: 90, position: [18, 7] });

  // A line of walls, then a door in it.
  await keyboard.press("w");
  const [x, y] = at(12, 7), top = y - 680 / 22 + 5;
  await mouse.move(x, top);
  await mouse.down();
  await mouse.move(at(14, 7)[0], top + 14, { steps: 4 });
  await mouse.up();
  await expect.poll(async () => (await saved(page)).upgrades.length).toBe(6);
  await keyboard.press("d");
  await mouse.click(at(13, 7)[0], top);
  await expect.poll(async () => (await saved(page)).upgrades.filter((u) => u.type === "door").length).toBe(2);
  await keyboard.press("v");
  await mouse.click(at(13, 7)[0], top - 3);
  await page.getByRole("button", { name: /^Open/ }).click();
  await expect.poll(async () => (await saved(page)).upgrades.some((u) => u.open)).toBe(true);
  await shot(page, "walls");

  // Without its bridge, the ship cannot fly.
  await keyboard.press("x");
  await mouse.click(...at(13, 8));
  await expect(status).toHaveText("Not ready to fly");
  await shot(page, "needs");
  await page.getByRole("button", { name: "✕ Bridge" }).click();
  await expect(page.getByRole("button", { name: "Bridge V1 T2" })).toBeVisible();
  await keyboard.press("Control+z");
  await expect(status).toHaveText("Ready to fly");
  await keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /^Select/ })).toHaveAttribute("aria-pressed", "true");

  // A reinforcement turns by itself against the hull, outside.
  await page.getByRole("button", { name: "Hull", exact: true }).click();
  await page.getByRole("button", { name: "Reinforcement V1 T2" }).click();
  await mouse.move(...at(10, 8.5));
  await shot(page, "armor");
  await mouse.click(...at(10, 8.5));
  await expect.poll(async () => (await saved(page)).components.at(-1)).toMatchObject({ rotation: 270, position: [10, 8] });
  await keyboard.press("Escape");

  // The ship is still there after a reload.
  await page.reload();
  await expect(page.locator(".state")).toContainText("35 tiles");

  // A large ship, with everything on.
  await page.locator("summary").click();
  await shot(page, "menu");
  await page.getByRole("button", { name: "Test ship" }).click();
  await page.keyboard.press("Home");
  await page.keyboard.press("p");
  await page.keyboard.press("4");
  await page.waitForTimeout(700);
  await expect(status).toHaveText("Ready to fly");
  await shot(page, "large");
  expect(errors).toEqual([]);
});
