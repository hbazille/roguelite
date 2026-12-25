import rules from "../../data/run.json";
import { type Cargo, slotsFor } from "../live";
import { edgeKey, key, type Ship } from "../ship";
import { slotsOn, surplusOf } from "./hold";
import type { Run } from "./run";
import { t } from "../../text";

// Between two battles, the player builds with scrap and the components of the reserve. The price is the difference between the ship of the run and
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

/** The hold and the reserve once the ship is built this way: scrap is spent, components leave the reserve or go there. Below zero, something is missing. */
export function stockAfter({ ship, hold, reserve }: Run, to: Ship): { hold: Cargo; reserve: Cargo } {
  const left: Record<string, number> = { ...reserve };
  for (const { id } of ship.components) left[id] = (left[id] ?? 0) + 1;
  for (const { id } of to.components) left[id] = (left[id] ?? 0) - 1;
  return { hold: { ...hold, scrap: (hold.scrap ?? 0) - priceOf(ship, to) }, reserve: Object.fromEntries(Object.entries(left).filter(([, count]) => count)) };
}

/** Why the player cannot build this ship, or nothing. The building rules are checked apart, by problems(). */
export function whyNotBuild(run: Run, to: Ship): string | undefined {
  const { hold, reserve } = stockAfter(run, to), scrap = hold.scrap ?? 0;
  if (scrap < 0) return t("{count} more scrap needed", { count: -scrap });
  if (Object.values(reserve).some((count) => count < 0)) return t("None left in the reserve");
  // After a battle there can already be too many: only what makes it worse is refused.
  if (surplusOf(reserve) > surplusOf(run.reserve)) return t("The reserve is full");
  return slotsFor(hold) > slotsOn(to, run.objects) ? t("The storage is full") : undefined;
}

/** The run with this ship built, and paid. */
export const build = (run: Run, ship: Ship): Run => ({ ...run, ship, ...stockAfter(run, ship) });
