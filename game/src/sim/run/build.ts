import rules from "../../data/run.json";
import { type Cargo, slotsFor } from "../live";
import { edgeKey, key, type Ship } from "../ship";
import { slotsOn } from "./hold";
import type { Run } from "./run";
import { t } from "../../text";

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

/**
 * The storage and the reserve once the ship is built this way: scrap is spent, components go in and out. Those of the reserve are used first,
 * and nothing goes back there. Below zero, something is missing.
 */
export function stockAfter({ ship, hold, reserve = {} }: Run, to: Ship): { hold: Cargo; reserve: Cargo } {
  const next: Record<string, number> = { ...hold }, left: Record<string, number> = { ...reserve }, moved: Record<string, number> = {};
  next.scrap = (next.scrap ?? 0) - priceOf(ship, to);
  for (const { id } of ship.components) moved[id] = (moved[id] ?? 0) + 1;
  for (const { id } of to.components) moved[id] = (moved[id] ?? 0) - 1;
  for (const [id, count] of Object.entries(moved)) {
    const taken = Math.min(left[id] ?? 0, Math.max(0, -count));
    if (taken) left[id] = left[id]! - taken;
    next[id] = (next[id] ?? 0) + count + taken;
  }
  return { hold: next, reserve: left };
}

/** The storage alone. */
export const holdAfter = (run: Run, to: Ship): Cargo => stockAfter(run, to).hold;

/** Why the player cannot build this ship, or nothing. The building rules are checked apart, by problems(). */
export function whyNotBuild(run: Run, to: Ship): string | undefined {
  const hold = holdAfter(run, to), scrap = hold.scrap ?? 0;
  if (scrap < 0) return t("{count} more scrap needed", { count: -scrap });
  if (Object.values(hold).some((count) => count < 0)) return t("None left in the storage");
  return slotsFor(hold) > slotsOn(to, run.objects) ? t("The storage is full") : undefined;
}

/** The run with this ship built, and paid. */
export const build = (run: Run, ship: Ship): Run => ({ ...run, ship, ...stockAfter(run, ship) });
