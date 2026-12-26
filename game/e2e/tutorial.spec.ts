import { expect, test } from "@playwright/test";
import { click, open, spot } from "./chapter";

test("from the title to the first chapter, then the next one", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Tutorial" }).click();
  await expect(page.locator(".chapter")).toHaveCount(12);
  await expect(page.locator(".chapter.next")).toContainText("Time");
  await page.screenshot({ path: "e2e/output/tutorial-list.png" });
  // The window of a browser on a small laptop: the whole list, without scrolling.
  await page.setViewportSize({ width: 1024, height: 560 });
  expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);
  await page.screenshot({ path: "e2e/output/tutorial-list-small.png" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator(".chapter.next").click();
  await expect(page.locator(".top h1")).toHaveText("Time");

  const { next, over } = await open(page, "build");
  await page.locator(".tool.floor").click();
  await click(page, "yard", 14, 13);
  await click(page, "yard", 14, 14);
  await next(1);
  const drag = async (card: string, x: number, y: number) => {
    const box = (await page.locator(card).boundingBox())!, [toX, toY] = await spot(page, "yard", x, y);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(toX - 40, toY, { steps: 4 });
    await page.mouse.move(toX, toY, { steps: 4 });
    await page.mouse.up();
  };
  // One and a half tiles high from the top of the engine; the laser has its tip above.
  await drag(".card[data-id^=thruster]", 14, 14);
  await next(2);
  await expect(page.locator("[data-lit]")).toHaveText("Weapons");
  await page.getByRole("button", { name: "Weapons" }).click();
  await drag(".card[data-id^=weapon_laser]", 10, 11);
  await next(3);
  await expect(page.locator("[data-lit]")).toHaveText("Missile Launcher");
  await page.getByRole("button", { name: "Missile Launcher" }).click();
  await page.locator(".card[data-id^=weapon_rocket]").click();
  await expect(page.locator(".tool.turn")).toHaveAttribute("data-lit");
  await page.keyboard.press("r");
  await click(page, "yard", 14, 11);
  await next(4);
  // Before the tool: it makes the bar higher, and the ship does not move.
  const door = await spot(page, "yard", 13, 12.52);
  await page.locator(".tool.door").click();
  await page.mouse.click(...door);
  await over();

  await page.getByRole("link", { name: "Next: Energy" }).click();
  await expect(page.locator(".top h1")).toHaveText("Energy");
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await page.getByRole("link", { name: "Chapters" }).click();
  await expect(page.locator(".chapter").nth(1)).toContainText("✓");
  await expect(page.locator(".chapter.next")).toContainText("Time");
  await page.screenshot({ path: "e2e/output/tutorial-list-done.png" });
});

test("time", async ({ page }) => {
  const { look, next, over, read } = await open(page, "time");
  await read(1);
  await expect(page.locator(".pause")).toHaveAttribute("data-lit");
  await page.keyboard.press("Space");
  await next(2);
  await next(3);
  await page.keyboard.press("Space");
  await next(4);
  await page.getByRole("button", { name: "Shoot" }).click();
  await next(5);
  await page.getByTitle("Twice as fast").click();
  await over();
  await look("over");
});

test("levels: a laser gets through a shield", async ({ page }) => {
  test.setTimeout(90_000);
  const { next, over } = await open(page, "levels");
  await page.locator("[data-component=weapon_laser] .aim-at").click();
  await click(page, "foe", 12, 13);
  await next(1);
  await page.getByTitle("Twice as fast").click();
  await next(2);
  await page.locator(".member").first().click();
  await click(page, "own", 14, 11);
  await next(3);
  await over();
});

test("energy: a chapter can be played again, or skipped", async ({ page }) => {
  const { next, over, read } = await open(page, "energy"), turn = (id: string) => page.locator(`[data-component=${id}] .switch`).click();
  await read(1);
  await read(2);
  await read(3);
  await expect(page.locator("[data-component=shield_generator] .switch")).toHaveAttribute("data-lit");
  await turn("shield_generator");
  await next(4);
  await page.getByRole("button", { name: "Start again" }).click();
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.locator(".guide .on")).toHaveCount(0);
  for (const step of [1, 2, 3]) await read(step);
  await turn("shield_generator");
  await next(4);
  await turn("thruster_engine");
  await next(5);
  await turn("life_infirmary");
  await turn("weapon_ion");
  await over();
  await page.getByRole("button", { name: "Play again" }).click();
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.locator(".guide p")).toContainText("Your reactor gives 10 points of energy");
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(page.locator(".top h1")).toHaveText("Crew");
});

test("crew", async ({ page }) => {
  test.setTimeout(90_000);
  const { next, over, read } = await open(page, "crew");
  await page.locator(".member").first().click();
  await next(1);
  await click(page, "own", 14, 11);
  await page.keyboard.press("Space");
  await next(2);
  await read(3);
  await click(page, "own", 13, 9);
  await page.keyboard.press("Space");
  await next(4);
  await page.locator("[data-component=life_infirmary] .switch").click();
  await click(page, "own", 13, 14);
  await over();
});

test("fire and air", async ({ page }) => {
  test.setTimeout(90_000);
  const { look, next, over, read } = await open(page, "hazards");
  await page.locator(".member").nth(1).click();
  await click(page, "own", 14, 11);
  await page.keyboard.press("Space");
  await next(1);
  await page.locator("[data-component=life_extinguisher] .switch").click();
  await next(2);
  await read(3);
  // Someone is still in hand: the lesson says so.
  await expect(page.locator(".guide .tell")).toContainText("Deselect Bolt first");
  await look("4-in-hand");
  await page.keyboard.press("Escape");
  await expect(page.locator(".guide .tell")).toHaveCount(0);
  // The inner door of the room, then the one in the hull.
  await click(page, "own", 12.52, 10);
  await page.waitForTimeout(200);
  await look("4-airlock");
  await click(page, "own", 13.48, 9);
  await page.keyboard.press("Space");
  await next(4);
  await page.locator(".member").nth(1).click();
  await click(page, "own", 13, 9);
  await page.getByTitle("Twice as fast").click();
  await over();
});

test("attack: the reactor explodes, and nothing is left", async ({ page }) => {
  test.setTimeout(90_000);
  const { look, next, over, read } = await open(page, "attack");
  await read(1);
  await page.locator("[data-component=weapon_laser] .aim-at").click();
  await page.waitForTimeout(200);
  await look("2-aiming");
  await click(page, "foe", 12, 13);
  await next(2);
  await page.locator("[data-component=weapon_ion] .aim-at").click();
  await page.waitForTimeout(300);
  await look("3-anywhere");
  // Far from the reactor: ions turn the shield off all the same.
  await click(page, "foe", 11, 10);
  await next(3);
  await read(4);
  await page.locator(".member").first().click();
  await click(page, "own", 14, 11);
  await page.getByTitle("Twice as fast").click();
  const victory = page.getByRole("alertdialog", { name: "Victory" });
  await next(5, 40_000);
  // The window waits until the last words are read.
  await page.waitForTimeout(1500);
  await expect(victory).toBeHidden();
  await page.getByRole("button", { name: "Understood" }).click();
  await expect(victory).toContainText("nothing is left to take");
  await page.waitForTimeout(500);
  await look("victory");
  await victory.getByRole("button", { name: "Continue" }).click();
  await over();
});

test("win its components: without its crew, up to the reward", async ({ page }) => {
  test.setTimeout(90_000);
  const { look, next, over, read } = await open(page, "spoils");
  await read(1);
  await page.locator("[data-component=weapon_laser] .aim-at").click();
  await click(page, "foe", 13, 11);
  await next(2);
  await page.getByTitle("Twice as fast").click();
  await next(3, 40_000);
  const victory = page.getByRole("alertdialog", { name: "Victory" });
  await expect(victory).toBeHidden();
  await page.getByRole("button", { name: "Understood" }).click();
  await expect(victory).toBeVisible();
  await page.waitForTimeout(500);
  await look("victory");
  await victory.locator(".rewards button").nth(1).hover();
  await page.waitForTimeout(300);
  await look("victory-compare");
  await victory.locator(".rewards button").first().click();
  await over();
});

test("missiles and drones: a tile of the enemy is torn off, then a drone shoots a missile down", async ({ page }) => {
  test.setTimeout(90_000);
  const { look, next, over, read } = await open(page, "missiles");
  for (const step of [1, 2, 3]) await read(step);
  await page.locator("[data-component=weapon_rocket] .aim-at").click();
  await click(page, "foe", 13, 10.5);
  await page.waitForTimeout(200);
  await look("4-side");
  await page.getByRole("button", { name: "From the right" }).click();
  await next(4);
  await page.locator(".member").first().click();
  await click(page, "own", 10, 11);
  await page.getByTitle("Twice as fast").click();
  await next(5);
  await next(6, 40_000);
  await read(7);
  await page.locator("[data-component=weapon_drone_bay] .now").click();
  await expect(page.locator(".guide p")).toContainText("Watch your drone", { timeout: 15_000 });
  // The missile, on its way, then when it bursts.
  await page.waitForTimeout(900);
  await look("9-comes");
  await next(9);
  await page.locator("[data-component=thruster_engine] .switch").click();
  await page.locator("[data-component=thruster_engine] .switch").click();
  await next(10);
  await page.getByRole("button", { name: "Jump away" }).click();
  await over();
});

test("see and hack", async ({ page }) => {
  test.setTimeout(90_000);
  const { next, over } = await open(page, "spying");
  await page.locator("[data-component=nerve_sensors] .switch").click();
  await next(1);
  await page.locator(".member").first().click();
  await click(page, "own", 13, 9);
  await page.keyboard.press("Space");
  await next(2);
  await page.locator("[data-component=nerve_hacking] .aim-at").click();
  await click(page, "foe", 13, 11);
  await page.getByTitle("Twice as fast").click();
  await next(3, 40_000);
  await page.getByRole("button", { name: "Understood" }).click();
  await over();
});
