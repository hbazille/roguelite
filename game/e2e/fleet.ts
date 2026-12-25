import type { Page } from "@playwright/test";
import type { Ship } from "../src/sim/ship";

const KEY = "last-hope.dev.fleet";

/** Leaves these ships alone in the browser, the first one chosen. */
export const putShips = (page: Page, ...ships: unknown[]) => page.evaluate(([key, text]) => localStorage.setItem(key!, text!),
  [KEY, JSON.stringify({ index: 0, ships: ships.map((ship, i) => ({ name: `Ship ${i + 1}`, ship })) })]);

/** The ship on which the player works, with its last changes. */
export const savedShip = (page: Page): Promise<Ship> => page.evaluate((key) => {
  const { index, ships } = JSON.parse(localStorage.getItem(key) ?? "");
  return ships[index].draft ?? ships[index].ship;
}, KEY);

/** Starts a run with this ship, from the screen of the choice. */
export async function startRun(page: Page, ship: string) {
  await page.getByLabel("Ship", { exact: true }).selectOption({ label: ship });
  await page.getByRole("button", { name: "Start" }).click();
}

/**
 * Where the tiles of the box ship are on the screen: 5x6 tiles from 11,6. `middle`: what is in the middle of what the panels leave free.
 * `width` and `height`: tiles shown around it; `most`: pixels of a tile, at the largest zoom.
 */
export async function boxTiles(page: Page, width: number, height: number, [x0, y0] = [13, 8.5], most = 1.6 * 128) {
  const box = (await page.locator(".room").boundingBox())!, size = Math.min(most, box.width / width, box.height / height);
  const [left, top] = [box.x + box.width / 2 - x0 * size, box.y + box.height / 2 - y0 * size];
  return { size, at: (x: number, y: number): [number, number] => [left + x * size, top + y * size] };
}

/** Clicks on the frame of the enemy, from place to place, until `isDone`. */
export async function clickEnemy(page: Page, isDone: () => Promise<boolean>) {
  const box = (await page.locator(".scope").boundingBox())!;
  for (let part = .3; part < .75 && !await isDone(); part += .05) {
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * part);
    // The panels follow a little later.
    await page.waitForTimeout(150);
  }
}
