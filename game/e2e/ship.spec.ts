import { expect, type Page, test } from "@playwright/test";
import boxShip from "../tests/boxShip.json" with { type: "json" };
import { boxTiles, putShips, savedShip as saved, startRun } from "./fleet";

/** The shipyard shows a tile and a half around the ship, and its machines go one tile beyond the bow and the stern. */
const tilesOf = (page: Page) => boxTiles(page, 5 + 3, 6 + 2 + 3);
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
  await putShips(page, boxShip);
  await page.reload();
  await expect(page.locator(".card").first()).toBeVisible();
  await expect(page.locator(".family")).toHaveCount(6);
  await expect(page.locator(".kind:visible")).toHaveCount(4);
  await expect(status).toHaveText("Ready to fly");
  await shot(page, "box");
  const { at, size } = await tilesOf(page);

  // Drag a storage from the panel to the ship.
  await page.getByRole("button", { name: "Command and technical", exact: true }).click();
  await page.getByRole("button", { name: "Storage", exact: true }).click();
  const card = page.getByRole("button", { name: "Storage V1 T1" });
  await card.hover();
  await mouse.down();
  await mouse.move(...at(12, 8), { steps: 8 });
  await shot(page, "refused");
  await expect(page.locator(".tip")).toHaveText("On another machine");
  await mouse.move(...at(14, 9), { steps: 4 });
  await expect(page.locator(".tip")).toBeHidden();
  await mouse.up();
  await expect.poll(async () => (await saved(page))?.components.length).toBe(8);
  await expect(page.getByRole("heading", { name: "Storage" })).toBeVisible();
  await shot(page, "placed");
  await keyboard.press("Escape"); // it was still in hand, for another one

  // Move it by dragging, then to a wrong place: it goes back.
  await mouse.move(...at(14, 9));
  await mouse.down();
  await mouse.move(...at(13, 9), { steps: 6 });
  await mouse.up();
  await expect.poll(async () => (await saved(page)).components.at(-1)!.position).toEqual([13, 9]);
  await mouse.down();
  await mouse.move(...at(12, 8), { steps: 6 });
  await mouse.up();
  await expect(page.getByRole("heading", { name: "Storage" })).toBeVisible();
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
  const [x, y] = at(12, 7), top = y - size / 2 + 5;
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

  // A better hull.
  await page.getByTitle("Hull of tier 3").click();
  await expect.poll(async () => (await saved(page)).hull).toBe(3);
  await shot(page, "hull");

  // The ship is still there after a reload.
  await page.reload();
  await expect(page.locator(".state")).toContainText("35 tiles");

  // A large ship, with everything on.
  await page.getByTitle("Ship file").click();
  await shot(page, "menu");
  await page.getByRole("button", { name: "New from the test ship" }).click();
  await expect(page.getByLabel("Ship", { exact: true })).toHaveValue("1");
  await expect(page.locator(".state")).not.toContainText("35 tiles");
  await expect(page.locator(".card").first()).toBeVisible();
  await page.keyboard.press("Home");
  await page.keyboard.press("p");
  await page.keyboard.press("4");
  await page.waitForTimeout(700);
  await expect(status).toHaveText("Ready to fly");
  await shot(page, "large");

  // The first ship did not change.
  await page.getByLabel("Ship", { exact: true }).selectOption({ label: "Ship 1" });
  await expect(page.locator(".state")).toContainText("35 tiles");
  await expect(page.locator(".card").first()).toBeVisible();

  // Ships made by chance: the same seed with other criteria, then a new one.
  await page.getByRole("button", { name: "Generate a ship" }).click();
  await page.getByRole("button", { name: "Large" }).click();
  await page.getByRole("button", { name: "T3" }).last().click();
  await page.getByLabel("Style").selectOption("Carrier");
  await page.getByLabel("Shape").selectOption("Trident");
  await page.getByLabel("Seed").fill("1234");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("note")).toHaveText("Carrier, trident. Missiles and drones, a laser in reserve.");
  await expect(status).toHaveText("Ready to fly");
  await expect.poll(async () => (await saved(page)).hull).toBe(3);
  await page.waitForTimeout(500);
  await shot(page, "generated");
  // The panel gives way to what is selected.
  await page.mouse.click(746, 490);
  await expect(page.locator(".inspector")).toBeVisible();
  await expect(page.getByRole("button", { name: "New ship" })).toBeHidden();
  await page.getByRole("button", { name: "Generate a ship" }).click();
  const first = JSON.stringify(await saved(page));
  await page.getByRole("button", { name: "New ship" }).click();
  await expect.poll(async () => JSON.stringify(await saved(page))).not.toBe(first);
  await expect(status).toHaveText("Ready to fly");
  expect(errors).toEqual([]);
});

test("a machine that the crew cannot reach has a sign", async ({ page }) => {
  // Walls on the three free sides of the storage, at 15,8.
  const walls = ["north", "south", "west"].map((side) => ({ type: "wall", tier: 1, position: [15, 8], side }));
  await page.goto("/#/dev/ship");
  await putShips(page, { ...boxShip, upgrades: [...boxShip.upgrades, ...walls] });
  await page.reload();
  await expect(page.locator(".card").first()).toBeVisible();
  const { at } = await tilesOf(page);
  await page.mouse.move(...at(15, 8));
  await expect(page.locator(".tip")).toHaveText("Out of reach of the crew");
  await shot(page, "reach");
  await page.mouse.move(...at(13, 8));
  await expect(page.locator(".tip")).toBeHidden();
  await expect(page.getByRole("status")).toHaveText("Ready to fly");
});

test("ships are saved, then chosen for a battle, then deleted", async ({ page }) => {
  let answer = "";
  page.on("dialog", (d) => d.accept(d.type() === "prompt" ? answer : undefined));
  await page.goto("/#/dev/ship");
  await putShips(page, boxShip);
  await page.reload();
  const save = page.getByRole("button", { name: "Save", exact: true }), list = page.getByLabel("Ship", { exact: true });
  const remove = page.getByRole("button", { name: "Delete" }), hull = (tier: number) => page.getByTitle(`Hull of tier ${tier}`);
  await expect(save).toBeDisabled();
  await expect(remove).toBeDisabled();

  // A change is a draft until it is saved: it stays after a reload, and a battle does not use it.
  await hull(3).click();
  await expect(save).toBeEnabled();
  await page.reload();
  await expect(hull(3)).toHaveAttribute("aria-pressed", "true");
  await page.goto("/#/dev/battle");
  await expect(page.locator(".takeoff .facts")).toContainText("not saved");
  await page.goto("/#/dev/ship");

  // Under another name: the first ship did not change.
  answer = "Gold box";
  await page.getByRole("button", { name: "Save as new" }).click();
  await expect(list.locator(":checked")).toHaveText("Gold box");
  await expect(save).toBeDisabled();
  await list.selectOption({ label: "Ship 1" });
  await expect(hull(1)).toHaveAttribute("aria-pressed", "true");
  await hull(2).click();
  await save.click();
  await expect(save).toBeDisabled();
  await shot(page, "saved");

  await page.goto("/#/dev/battle");
  await expect(list.locator("option")).toHaveText(["Generated ship", "Ship 1", "Gold box"]);
  await expect(page.locator(".takeoff .facts")).not.toContainText("not saved");
  await page.screenshot({ path: "e2e/output/battle-fleet.png" });
  await page.goto("/#/dev/ship");
  await list.selectOption({ label: "Gold box" });
  await expect(hull(3)).toHaveAttribute("aria-pressed", "true");
  await remove.click();
  await expect(list.locator("option")).toHaveText(["Ship 1"]);
  await page.goto("/#/dev/battle");
  await expect(list.locator("option")).toHaveText(["Generated ship", "Ship 1"]);
  await startRun(page, "Ship 1");
  await expect(page.getByRole("status")).toHaveText("Flying");
});
