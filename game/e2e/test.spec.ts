import { expect, type Page, test } from "@playwright/test";
import testShip from "../src/data/testShip.json" with { type: "json" };
import boxShip from "../tests/boxShip.json" with { type: "json" };

const shot = (page: Page, name: string) => page.waitForTimeout(200).then(() => page.screenshot({ path: `e2e/output/test-${name}.png` }));
/** Middle of a tile of the box ship on the screen: 5x6 tiles from 11,6, in the middle of what the panels leave free. */
const at = (x: number, y: number): [number, number] => [750 + (x + .5 - 13.5) * 68, 430 + (y + .5 - 9) * 68];
const put = (page: Page, ship: unknown) => page.evaluate((text) => localStorage.setItem("last-hope.dev.ship", text), JSON.stringify(ship));

test("a ship that lives", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/#/dev");
  await put(page, boxShip);
  await page.getByRole("link", { name: "Ship editor" }).click();
  await page.getByRole("link", { name: "Test", exact: true }).click();
  const status = page.getByRole("status"), energy = page.locator(".gauge.energy b"), { keyboard, mouse } = page;
  await expect(status).toHaveText("Flying");
  await shot(page, "start");

  // Someone of the crew goes to work on the bridge; the hold gets full.
  await page.locator(".member").first().click();
  await mouse.click(...at(13, 7));
  await keyboard.press("Escape");
  await page.locator(".counters button").first().click();
  await expect(page.locator(".log")).toContainText("The storage is full");

  // Energy: a machine off gives its share back.
  const before = await energy.textContent();
  await page.getByRole("button", { name: "Energy of Oxygen Generator" }).click();
  await expect(status).toHaveText("No oxygen generator");
  await expect(energy).not.toHaveText(before!);
  await page.getByRole("button", { name: "Energy of Oxygen Generator" }).click();
  await expect(energy).toHaveText(before!);

  // The bridge takes a shot, then is repaired.
  await mouse.click(...at(13, 8));
  await expect(page.locator(".inspector h2")).toHaveText("Bridge");
  const structure = page.locator(".inspector .gauge b").first(), full = await structure.textContent();
  await page.getByRole("button", { name: "Laser", exact: true }).last().click();
  await page.getByTitle("Enemy of tier 4").click();
  await mouse.move(...at(13, 8));
  await shot(page, "aim");
  await mouse.click(...at(13, 8));
  await expect(structure).not.toHaveText(full!);
  await shot(page, "hit");
  await page.getByRole("button", { name: "Repair", exact: true }).click();
  await mouse.click(...at(13, 8));
  await expect(structure).toHaveText(full!);

  // A pause stops everything.
  await keyboard.press("Space");
  await expect(status).toHaveText("Paused");
  await keyboard.press("Space");
  await expect(status).toHaveText("Flying");

  // A door is opened by a click; a hacker closes it, then takes a machine.
  const [x, y] = at(13, 10), doorway: [number, number] = [x, y - 34];
  await keyboard.press("r");
  await expect(page.locator(".log")).toBeEmpty();
  await mouse.click(...doorway);
  await page.getByRole("button", { name: "Hack", exact: true }).click();
  await page.getByTitle("Enemy of tier 4").click();
  await shot(page, "door");
  await mouse.click(...doorway);
  await mouse.click(...at(15, 6));
  await expect(page.locator(".log")).toContainText("Oxygen Generator hacked");
  await expect(status).toHaveText("No oxygen generator");
  await shot(page, "hacked");

  // What the sensors of another ship see.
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

  // A large ship: not everything runs at once, weapons act by themselves.
  await put(page, testShip);
  await page.reload();
  await expect(status).toHaveText("Flying");
  await page.locator(".unit:not(.off) .auto").first().click();
  await shot(page, "large");
  await page.waitForTimeout(5200);
  await shot(page, "shoots");
  await page.getByRole("link", { name: "Shipyard" }).click();
  await expect(page.locator(".card").first()).toBeVisible();
  expect(errors).toEqual([]);
});
