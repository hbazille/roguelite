import combat from "../../data/combat.json";
import { isShield } from "../objects";
import { SHIELD_MAX, type Shot } from "../ship";
import { isWorking, levelOf } from "./energy";
import type { LiveShip, Machine } from "./live";

const generatorsOf = (live: LiveShip) => live.machines.filter((m) => isShield(m.object));
const withoutIons = (machine: Machine): Machine => ({ ...machine, state: { ...machine.state, ionized: [] } });
const levelsOf = (live: LiveShip, generators: Machine[]) =>
  Math.min(SHIELD_MAX, generators.reduce((sum, m) => sum + (isWorking(live, m) ? levelOf(m) : 0), 0));

/** Levels of the shield now, and without what ions do to its generators. */
export function shieldOf(live: LiveShip): { level: number; full: number } {
  const generators = generatorsOf(live);
  return { level: levelsOf(live, generators), full: levelsOf(live, generators.map(withoutIons)) };
}

/** Damage that gets past the shield: each active level takes one point, and stays as it is. Only ions turn it off. */
export const pastShield = (live: LiveShip, { damage = 0, ignoresShield }: Shot) => ignoresShield ? damage : Math.max(0, damage - shieldOf(live).level);

/** The shield stops the whole shot: a laser that is too weak, or an ion shot, which ionizes a generator instead of its target. */
export const isBlocked = (live: LiveShip, shot: Shot) => shot.ion ? shieldOf(live).level > 0 : !!shot.damage && !pastShield(live, shot);

/** Ions that the shield stops: its strongest generator is ionized, until the shield has one level less, even when its generators give more than its limit. */
export function ionizeShield(live: LiveShip) {
  const { level } = shieldOf(live);
  while (level && shieldOf(live).level === level) {
    const [strongest] = generatorsOf(live).filter((m) => isWorking(live, m)).sort((a, b) => levelOf(b) - levelOf(a));
    strongest!.state.ionized.push(combat.ionSeconds);
  }
}
