import { expect, type Page, test } from "@playwright/test";

/** What each view shows around the middle of its ship, in tiles: the ship of the player with its shield, the enemy, and the yard. */
const VIEWS = {
  own: { frame: ".room", middle: [12.5, 11.77], size: [7.67, 11] },
  foe: { frame: ".scope", middle: [12.5, 12.16], size: [7.27, 9.8] },
  yard: { frame: ".room", middle: [12.5, 12], size: [8, 11] },
  // With a launcher out of the left side.
  stop: { frame: ".room", middle: [12, 12], size: [9, 11] },
} as const;

/** Where the middle of a tile is on the screen. */
async function spot(page: Page, view: keyof typeof VIEWS, x: number, y: number): Promise<[number, number]> {
  const { frame, middle, size } = VIEWS[view], box = (await page.locator(frame).boundingBox())!;
  const scale = Math.min(1.6 * 128, box.width / size[0], box.height / size[1]);
  return [box.x + box.width / 2 + (x + .5 - middle[0]) * scale, box.y + box.height / 2 + (y + .5 - middle[1]) * scale];
}
const click = async (page: Page, view: keyof typeof VIEWS, x: number, y: number) => page.mouse.click(...await spot(page, view, x, y));

/** Opens a chapter, and says when its steps are done. */
async function open(page: Page, id: string) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`/#/tutorial/${id}`);
  const text = page.locator(".guide p"), done = page.locator(".guide .steps .on");
  const look = (name: string) => page.screenshot({ path: `e2e/output/tutorial-${id}-${name}.png` });
  // First, what the chapter is about, and where the instructions are.
  const briefing = page.getByRole("dialog", { name: "Instructions" });
  await expect(briefing).toBeVisible();
  await page.waitForTimeout(300);
  await look("0");
  await briefing.getByRole("button", { name: "Start" }).click();
  await expect(text).not.toBeEmpty();
  await page.waitForTimeout(600);
  await look("1");
  return {
    look,
    /** The step is checked, then the next one comes. */
    async next(step: number, timeout = 15_000) {
      await expect(done).toHaveCount(step, { timeout });
      if (await page.locator(".steps .now").count() === 0) await page.waitForTimeout(1500);
      await page.waitForTimeout(300);
      if (await page.locator(".guide").count()) await look(String(step + 1));
    },
    async over() {
      await expect(page.locator(".chapter-end")).toBeVisible({ timeout: 15_000 });
      await page.waitForTimeout(200);
      await look("end");
      expect(errors).toEqual([]);
    },
  };
}

test("from the title to the first chapter, then the next one", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Tutorial" }).click();
  await expect(page.locator(".chapter")).toHaveCount(10);
  await expect(page.locator(".chapter.next")).toContainText("Time");
  await page.screenshot({ path: "e2e/output/tutorial-list.png" });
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
  await drag(".card[data-id^=weapon_laser]", 14, 11);
  await next(3);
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
  const { look, next, over } = await open(page, "time");
  await expect(page.locator(".pause")).toHaveAttribute("data-lit");
  await page.keyboard.press("Space");
  await next(1);
  await next(2);
  await page.keyboard.press("Space");
  await next(3);
  await page.getByRole("button", { name: "Shoot" }).click();
  await next(4);
  await page.getByTitle("Twice as fast").click();
  await over();
  await look("over");
});

test("one more level: a laser gets through a shield", async ({ page }) => {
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
  const { next, over } = await open(page, "energy"), turn = (id: string) => page.locator(`[data-component=${id}] .switch`).click();
  await expect(page.locator("[data-component=shield_generator] .switch")).toHaveAttribute("data-lit");
  await turn("shield_generator");
  await next(1);
  await page.getByRole("button", { name: "Start again" }).click();
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.locator(".guide .on")).toHaveCount(0);
  await turn("shield_generator");
  await next(1);
  await turn("thruster_engine");
  await next(2);
  await turn("life_infirmary");
  await turn("weapon_ion");
  await over();
  await page.getByRole("button", { name: "Play again" }).click();
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.locator(".guide p")).toHaveText("Switch the shield on.");
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(page.locator(".top h1")).toHaveText("Crew");
});

test("crew", async ({ page }) => {
  test.setTimeout(90_000);
  const { next, over } = await open(page, "crew");
  await page.locator(".member").first().click();
  await next(1);
  await click(page, "own", 14, 11);
  await page.keyboard.press("Space");
  await next(2);
  await click(page, "own", 13, 9);
  await next(3);
  await page.locator("[data-component=life_infirmary] .switch").click();
  await click(page, "own", 13, 14);
  await over();
});

test("fire and air", async ({ page }) => {
  test.setTimeout(90_000);
  const { look, next, over } = await open(page, "hazards");
  await page.locator(".member").nth(1).click();
  await click(page, "own", 14, 11);
  await page.keyboard.press("Space");
  await next(1);
  await page.locator("[data-component=life_extinguisher] .switch").click();
  await next(2);
  await page.keyboard.press("Escape");
  // The inner door of the room, then the one in the hull.
  await click(page, "own", 12.52, 10);
  await page.waitForTimeout(200);
  await look("3-airlock");
  await click(page, "own", 13.48, 9);
  await page.keyboard.press("Space");
  await next(3);
  await page.locator(".member").nth(1).click();
  await click(page, "own", 13, 9);
  await page.getByTitle("Twice as fast").click();
  await over();
});

test("attack: up to the reward", async ({ page }) => {
  test.setTimeout(90_000);
  const { look, next, over } = await open(page, "attack");
  await page.getByRole("button", { name: "Understood" }).click();
  await next(1);
  await page.locator("[data-component=weapon_laser] .aim-at").click();
  await page.waitForTimeout(200);
  await look("2-aiming");
  await click(page, "foe", 12, 13);
  await next(2);
  await page.locator("[data-component=weapon_ion] .aim-at").click();
  await click(page, "foe", 12, 13);
  await next(3);
  await page.locator(".member").first().click();
  await click(page, "own", 14, 11);
  await page.getByTitle("Twice as fast").click();
  const victory = page.getByRole("alertdialog", { name: "Victory" });
  await expect(victory).toBeVisible({ timeout: 40_000 });
  await page.waitForTimeout(500);
  await look("victory");
  await victory.locator(".rewards button").nth(1).hover();
  await page.waitForTimeout(300);
  await look("victory-compare");
  await victory.locator(".rewards button").first().click();
  await over();
});

test("missiles and drones", async ({ page }) => {
  test.setTimeout(90_000);
  const { look, next, over } = await open(page, "missiles");
  await page.getByRole("button", { name: "Understood" }).click();
  await next(1);
  await page.locator("[data-component=weapon_rocket] .aim-at").click();
  await click(page, "foe", 10, 12);
  await page.waitForTimeout(200);
  await look("2-side");
  await page.getByRole("button", { name: "From the left" }).click();
  await next(2);
  await page.getByTitle("Twice as fast").click();
  await next(3, 40_000);
  await page.locator("[data-component=weapon_drone_bay] .now").click();
  await next(4);
  await page.locator("[data-component=thruster_engine] .switch").click();
  await page.locator("[data-component=thruster_engine] .switch").click();
  await next(5);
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
  await over();
});

test("the journey", async ({ page }) => {
  const { look, next, over } = await open(page, "journey");
  await page.getByRole("button", { name: "Shop", exact: true }).click();
  await page.waitForTimeout(300);
  await look("1-shop");
  await page.getByRole("button", { name: "Buy Infirmary T1" }).click();
  await next(1);
  await page.getByRole("button", { name: /^Buy (rocket|missile)/i }).click();
  await page.keyboard.press("Escape");
  await next(2);
  await page.getByRole("button", { name: "Reserve 1" }).click();
  await page.getByRole("button", { name: "Place Infirmary T1" }).click();
  await click(page, "stop", 13, 9.5);
  await next(3);
  await page.locator(".tool.floor").click();
  await click(page, "stop", 10, 10);
  await click(page, "stop", 10, 9);
  await next(4);
  await page.getByRole("button", { name: "Jump now" }).click();
  await over();
  await expect(page.getByRole("link", { name: "Back to the title" })).toBeVisible();
});
