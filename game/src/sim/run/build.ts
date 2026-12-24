import rules from "../../data/run.json";
import { type Cargo, slotsFor } from "../live";
import { edgeKey, key, type Ship } from "../ship";
import { slotsOn } from "./hold";
import type { Run } from "./run";

// Between two battles, the player builds with what is in the storage. The price is the difference between the ship of the run and
// the one being built: taking back what was just added costs nothing.

/** Scrap for a tile, a wall or a door of each tier, and each step of the hull. */
export const PRICES = rules.prices;

function priceOf(from: Ship, to: Ship): number {
  const floor = new Set(from.tiles.map((t) => key(...t.position))), name = (u: Ship["upgrades"][number]) => [edgeKey(u), u.type, u.tier].join();
  const barriers = new Set(from.upgrades.map(name));
  return to.tiles.filter((t) => !floor.has(key(...t.position))).length * PRICES.tile
    + to.upgrades.filter((u) => !barriers.has(name(u))).reduce((sum, u) => sum + PRICES[u.type] * u.tier, 0)
    + PRICES.hull.slice(from.hull, to.hull).reduce((sum, price) => sum + price, 0);
}

/** The storage once the ship is built this way: scrap is spent, components go in and out. Below zero, something is missing. */
export function holdAfter({ ship, hold }: Run, to: Ship): Cargo {
  const next: Record<string, number> = { ...hold }, add = (id: string, count: number) => { next[id] = (next[id] ?? 0) + count; };
  add("scrap", -priceOf(ship, to));
  for (const { id } of ship.components) add(id, 1);
  for (const { id } of to.components) add(id, -1);
  return next;
}

/** Why the player cannot build this ship, or nothing. The building rules are checked apart, by problems(). */
export function whyNotBuild(run: Run, to: Ship): string | undefined {
  const hold = holdAfter(run, to), scrap = hold.scrap ?? 0;
  if (scrap < 0) return `${-scrap} more scrap needed`;
  if (Object.values(hold).some((count) => count < 0)) return "None left in the storage";
  return slotsFor(hold) > slotsOn(to, run.objects) ? "The storage is full" : undefined;
}

/** The run with this ship built, and paid. */
export const build = (run: Run, ship: Ship): Run => ({ ...run, ship, hold: holdAfter(run, ship) });
