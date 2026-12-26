import { isShield } from "../objects";
import { SHIELD_MAX, type Shot } from "../ship";
import { isWorking, levelsWon } from "./energy";
import type { LiveShip } from "./live";

/** Levels of the shield now, and with nothing turned off. */
export function shieldOf(live: LiveShip): { level: number; full: number } {
  const levels = live.machines.reduce((sum, m) => sum + (isShield(m.object) && isWorking(live, m) ? (m.object.levels ?? 0) + levelsWon(m) : 0), 0);
  const full = Math.min(SHIELD_MAX, levels);
  return { level: Math.max(0, full - live.state.shieldOff.length), full };
}

/** Damage that gets past the shield: each active level takes one point, and stays as it is. Only ions turn it off. */
export const pastShield = (live: LiveShip, { damage = 0, ignoresShield }: Shot) => ignoresShield ? damage : Math.max(0, damage - shieldOf(live).level);

/** The shield stops the whole shot: a laser that is too weak, or an ion shot, which turns off a level instead of a machine. */
export const isBlocked = (live: LiveShip, shot: Shot) => shot.ion ? shieldOf(live).level > 0 : !!shot.damage && !pastShield(live, shot);
