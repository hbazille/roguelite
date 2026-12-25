import combat from "../../data/combat.json";
import { type Cargo, cargoOf, isBlownUp, isStanding, type LiveShip, slotsFor } from "../live";
import { isReactor } from "../objects";
import { Random } from "../random";
import type { Battle, Ransom, Spoils } from "./battle";

/** Mean tier of the machines that a ship was built with. */
const tierOf = ({ machines }: LiveShip) => machines.reduce((sum, m) => sum + (m.object.tier ?? 1), 0) / Math.max(1, machines.length);

/** Scrap and money that follow the tier of a ship, with some chance around it. */
function worthOf(live: LiveShip, { scrapPerTier, moneyPerTier, spread }: typeof combat.ransom): Ransom {
  const random = new Random(live.state.seed), tier = tierOf(live);
  const draw = (perTier: number) => Math.max(1, Math.round(random.around(perTier * tier, perTier * tier * spread)));
  return { scrap: draw(scrapPerTier), money: draw(moneyPerTier) };
}

/** What can be saved of the missiles and drones that it still had. */
const ammoOf = (live: LiveShip): Cargo => Object.fromEntries(Object.entries(cargoOf(live))
  .flatMap(([id, count]) => slotsFor({ [id]: count }) ? [[id, Math.ceil(count * combat.spoils.ammo)]] : []));

/**
 * What the winner can take on a ship that has lost: its scrap with a part of the missiles and drones left in its storages,
 * or one of its components, among all those that are whole. Its reactor stays there.
 * Nothing at all once this reactor has exploded.
 */
export function spoilsOf(live: LiveShip): Spoils | undefined {
  if (isBlownUp(live)) return undefined;
  const whole = live.machines.filter((m) => !isReactor(m.object) && m.state.structure > 0 && m.tiles.every((t) => isStanding(live, t.position)));
  return { components: [...new Set(whole.map((m) => m.object.id))].sort(), ammo: ammoOf(live), ...worthOf(live, combat.spoils) };
}

/** What a ship offers for its life. */
export const ransomOf = (live: LiveShip): Ransom => worthOf(live, combat.ransom);

/** What a ship takes from a battle that is over: spoils after a victory, a ransom when the other one paid. */
export function gainsOf({ end }: Battle, who: number): { spoils?: Spoils; ransom?: Ransom } {
  if (!end) return {};
  if ("winner" in end) return end.winner === who ? { spoils: end.spoils } : {};
  return "spared" in end && end.spared !== who ? { ransom: end.ransom } : {};
}

/** If a ship was beaten: not when it jumped away nor when it paid. */
export const isBeaten = ({ end }: Battle, who: number) => !!end && "winner" in end && end.winner !== who;
