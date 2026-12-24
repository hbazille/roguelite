import { isShield } from "../objects";
import { SHIELD_MAX } from "../ship";
import { isWorking, levelsWon } from "./energy";
import type { LiveShip } from "./live";

/** Levels of the shield now, and with nothing turned off. */
export function shieldOf(live: LiveShip): { level: number; full: number } {
  const levels = live.machines.reduce((sum, m) => sum + (isShield(m.object) && isWorking(live, m) ? (m.object.levels ?? 0) + levelsWon(m) : 0), 0);
  const full = Math.min(SHIELD_MAX, levels);
  return { level: Math.max(0, full - live.state.shieldOff.length), full };
}
