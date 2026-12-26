import { expect, type Page, test } from "@playwright/test";
import testShip from "../src/data/testShip.json" with { type: "json" };
import boxShip from "../tests/boxShip.json" with { type: "json" };
import { boxTiles, putShips } from "./fleet";

const shot = (page: Page, name: string) => page.waitForTimeout(200).then(() => page.screenshot({ path: `e2e/output/test-${name}.png` }));

test("a ship that lives", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  // The time gives the seed: always the same chance.
  await page.clock.setFixedTime(1_000_000_003);
  await page.goto("/#/dev");
  await putShips(page, boxShip, testShip);
  await page.getByRole("link", { name: "Ship editor" }).click();
  await page.getByRole("link", { name: "Test", exact: true }).click();
  const status = page.getByRole("status"), energy = page.locator(".reserve b"), { keyboard, mouse } = page;
  await expect(status).toHaveText("Flying");
  await shot(page, "start");
  // The bubble of its shield, with a quarter of a tile around: the ship is not in its middle.
  const { at, size } = await boxTiles(page, 9.17, 10.61, [13, 8.46]);

  // Someone of the crew goes to work on the bridge; the hold gets full.
  await page.locator(".member").first().click();
  await mouse.click(...at(13, 7));
  // They stay in hand until Escape or a right click.
  await expect(page.locator(".member").first()).toHaveAttribute("aria-pressed", "true");
  await mouse.click(...at(13, 7), { button: "right" });
  await expect(page.locator(".member").first()).toHaveAttribute("aria-pressed", "false");
  await page.locator(".hold button").first().click();
  await expect(page.locator(".log")).toContainText("The storage is full");

  // Energy: a machine off gives its share back.
  const before = await energy.textContent();
  await page.getByRole("button", { name: "Energy of Oxygen Generator" }).click();
  await expect(status).toHaveText("No oxygen generator");
  await expect(energy).not.toHaveText(before!);
  await page.getByRole("button", { name: "Energy of Oxygen Generator" }).click();
  await expect(energy).toHaveText(before!);

  // The bridge takes a shot, then is repaired. Away from the reactor: one shot would destroy it.
  await mouse.click(...at(13, 7));
  await expect(page.locator(".inspector h2")).toHaveText("Bridge");
  const structure = page.locator(".inspector .gauge b").first(), full = await structure.textContent();
  await page.getByRole("button", { name: "Laser", exact: true }).last().click();
  await page.getByTitle("Enemy of tier 4").click();
  await mouse.move(...at(13, 7));
  await shot(page, "aim");
  await mouse.click(...at(13, 7));
  await expect(structure).not.toHaveText(full!);
  await shot(page, "hit");
  await expect(status).toHaveText("No bridge");
  await page.getByRole("button", { name: "Repair", exact: true }).click();
  // The shot hits four tiles in a line.
  for (const y of [10, 9, 8, 7]) await mouse.click(...at(13, y));
  await expect(structure).toHaveText(full!);

  // A pause stops everything.
  await keyboard.press("Space");
  await expect(status).toHaveText("Paused");
  await keyboard.press("Space");
  await expect(status).toHaveText("Flying");

  // A door is opened by a click; a hacker closes it, then takes a machine.
  const [x, y] = at(13, 10), doorway: [number, number] = [x, y - size / 2];
  await keyboard.press("r");
  await expect(page.locator(".log")).toBeEmpty();
  await mouse.click(...doorway);
  await page.getByRole("button", { name: "Hack", exact: true }).click();
  await page.getByTitle("Enemy of tier 4").click();
  await shot(page, "door");
  await mouse.click(...doorway);
  await mouse.click(...at(15, 6));
  await expect(page.locator(".log")).toHaveText("Oxygen Generator hacked");
  await expect(status).toHaveText("No oxygen generator");
  await shot(page, "hacked");

  // Ions stop the bridge. What the sensors of another ship see: at level 2, the machines and their state.
  await page.getByRole("button", { name: "Ion Cannon", exact: true }).last().click();
  await page.getByTitle("Enemy of tier 4").click();
  await mouse.click(...at(13, 7));
  await expect(status).toHaveText("No bridge");
  await page.getByRole("button", { name: "Seen by" }).click();
  await page.getByTitle("Enemy of tier 1").click();
  await shot(page, "seen-1");
  await page.getByTitle("Enemy of tier 2").click();
  await shot(page, "seen-2");
  await page.getByTitle("Enemy of tier 4").click();

  // Rockets dig from the edge, until tiles are lost.
  await page.getByRole("button", { name: "Missile Launcher", exact: true }).last().click();
  for (let i = 0; i < 4; i++) await mouse.click(...at(14, 9));
  await expect(page.locator(".log")).toContainText("A tile is lost");
  await shot(page, "holes");
  await keyboard.press("r");
  await expect(page.locator(".log")).toBeEmpty();

  // A large ship: not everything runs at once, weapons act by themselves. Its engines share one sign.
  await page.getByLabel("Ship", { exact: true }).selectOption("1");
  await expect(status).toHaveText("Flying");
  const engines = page.getByRole("button", { name: "Energy of Engine" }), shown = await engines.getAttribute("title");
  await engines.click();
  await expect(engines).not.toHaveAttribute("title", shown!);
  await page.locator(".weapon:not(.off) .auto").first().click();
  await shot(page, "large");
  await page.waitForTimeout(7800);
  await shot(page, "shoots");
  await page.getByRole("link", { name: "Development" }).click();
  await expect(page.getByRole("link", { name: "Ship editor" })).toBeVisible();
  expect(errors).toEqual([]);
});
