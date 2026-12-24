import type { Page } from "@playwright/test";
import type { Ship } from "../src/sim/ship";

const KEY = "last-hope.dev.fleet";

/** Leaves these ships alone in the browser, the first one chosen. */
export const putShips = (page: Page, ...ships: unknown[]) => page.evaluate(([key, text]) => localStorage.setItem(key!, text!),
  [KEY, JSON.stringify({ index: 0, ships: ships.map((ship, i) => ({ name: `Ship ${i + 1}`, ship })) })]);

/** The ship on which the player works. */
export const savedShip = (page: Page): Promise<Ship> => page.evaluate((key) => {
  const { index, ships } = JSON.parse(localStorage.getItem(key) ?? "");
  return ships[index].ship;
}, KEY);
