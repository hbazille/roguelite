import combat from "../../data/combat.json";
import { isExtinguisher } from "../objects";
import { around, key, type Position, SIDES } from "../ship";
import { chance } from "./chance";
import { hurt } from "./damage";
import { isWorking, specNow, totalOf } from "./energy";
import type { Barrier, LiveShip, Machine, Tile } from "./live";
import { barrierAt, openRooms } from "./tiles";

/** Fires damage what they burn, and spread. An extinguisher puts them out on its effect tiles. */
export function burn(live: LiveShip, seconds: number) {
  const fires = [...live.tiles.values()].filter((t) => t.state.fire > 0);
  if (!fires.length) return;
  const extinguishers = live.machines.filter((m) => isExtinguisher(m.object) && isWorking(live, m));
  for (const tile of fires) {
    const near = extinguishers.filter((m) => reaches(m, tile.position));
    for (const machine of near) machine.state.acting = combat.actionSeconds;
    tile.state.fire = Math.max(0, tile.state.fire - near.length * seconds / combat.fire.putOutSeconds);
    hurt(live, tile, combat.fire.damage * seconds);
    if (tile.state.fire > 0) spread(live, tile, seconds);
  }
}

/** A fire reaches the tiles beside it by chance. A wall or a closed door holds it for a time. */
function spread(live: LiveShip, { position }: Tile, seconds: number) {
  around(position).forEach((place, i) => {
    const next = live.tiles.get(key(...place));
    if (!next || next.state.structure <= 0 || next.state.fire > 0) return;
    const barrier = barrierAt(live, position, SIDES[i]!);
    if (barrier) barrier.state.heat += seconds;
    if ((!barrier || holdOf(barrier) <= 0) && chance(live, combat.fire.spread * seconds)) next.state.fire = 1;
  });
}

/** Part of its resistance to fire that is left, from 0 to 1. */
export function holdOf({ upgrade, state }: Barrier): number {
  const limits = upgrade.type === "wall" ? combat.fire.wallSeconds : combat.fire.doorSeconds;
  return Math.max(0, 1 - state.heat / limits[upgrade.tier - 1]!);
}

/** The tile is one of its effect tiles, or under it. */
function reaches(machine: Machine, [x, y]: Position) {
  const range = specNow(machine).effect?.range ?? 0;
  return range === "ship" || machine.tiles.some(({ position: [a, b] }) => Math.abs(a - x) + Math.abs(b - y) <= range);
}

/** Oxygen generators fill the ship, its life empties it slowly, breaches empty it fast, and rooms open to space even faster. */
export function breathe(live: LiveShip, seconds: number) {
  const { gain, use, leak, openRoom } = combat.air, breaches = [...live.tiles.values()].filter((t) => t.state.breached).length;
  const change = gain * totalOf(live, "oxygen") - use - leak * breaches - openRoom * openRooms(live).length;
  live.state.air = Math.min(1, Math.max(0, live.state.air + change * seconds));
}
