import combat from "../../data/combat.json";
import { isExtinguisher } from "../objects";
import { around, groupsOf, key, type Position, SIDES, tilesOf } from "../ship";
import { chance } from "./chance";
import { isWorking, specNow, totalOf } from "./energy";
import { hurt } from "./damage";
import type { Barrier, LiveShip, Machine, Tile } from "./live";
import { barrierAt, isStanding } from "./tiles";

/**
 * Fires damage the machines, never the floor, and hurt the crew. They spread and last a long time, then go out by themselves;
 * sooner with an extinguisher or without air.
 */
export function burn(live: LiveShip, seconds: number) {
  const fires = [...live.tiles.values()].filter((t) => t.state.fire > 0);
  if (!fires.length) return;
  const extinguishers = live.machines.filter((m) => isExtinguisher(m.object) && isWorking(live, m));
  for (const tile of fires) {
    const near = extinguishers.filter((m) => reaches(m, tile.position));
    for (const machine of near) machine.state.acting = combat.actionSeconds;
    const { lasts, airlessSeconds, extinguishSeconds, leastAir } = combat.fire, isAirless = tile.state.air < leastAir;
    tile.state.fire = Math.max(0, tile.state.fire - (1 / lasts + near.length / extinguishSeconds + (isAirless ? 1 / airlessSeconds : 0)) * seconds);
    if (tile.state.fire > 0) spread(live, tile, seconds);
  }
  // Once for each machine, however many of its tiles burn: a large one, as a reactor, must not be lost faster.
  for (const machine of live.machines) {
    const tile = machine.tiles.find((t) => t.state.fire > 0);
    if (tile) hurt(live, tile, combat.fire.damage * seconds);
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
export function reaches(machine: Machine, [x, y]: Position) {
  const range = specNow(machine).effect?.range ?? 0;
  return range === "ship" || machine.tiles.some(({ position: [a, b] }) => Math.abs(a - x) + Math.abs(b - y) <= range);
}

/** Where a machine acts now, at its level: its effect tiles that still stand. Nothing for a machine without effect. */
export const reachOf = (live: LiveShip, machine: Machine): Position[] =>
  machine.spec.effect ? [...live.tiles.values()].map((t) => t.position).filter((t) => isStanding(live, t) && reaches(machine, t)) : [];

/** What each tile loses by the open doors of the hull: they empty their whole room, a small one faster. Nothing for the other tiles. */
function draughts(live: LiveShip): ReadonlyMap<string, number> {
  const open = [...live.barriers.values()].filter((b) => b.state.open).map((b) => tilesOf(b.upgrade).filter((t) => live.tiles.has(key(...t))));
  const doors = new Set(open.filter((tiles) => tiles.length === 1).map(([tile]) => key(...tile!)));
  if (!doors.size) return new Map();
  const floor = [...live.tiles.values()].map((t) => t.position).filter((t) => isStanding(live, t));
  return new Map(groupsOf(floor, (from, _, side) => !barrierAt(live, from, side)).flatMap((room) => {
    const count = room.filter((t) => doors.has(key(...t))).length;
    return count ? room.map((t): [string, number] => [key(...t), count * combat.air.airlock / room.length]) : [];
  }));
}

/**
 * Oxygen generators fill every tile and the ship uses it slowly. It leaves by breaches, holes and open doors of the hull,
 * and flows between tiles until a wall or a closed door.
 */
export function breathe(live: LiveShip, seconds: number) {
  const { gain, use, flow, leak, hole } = combat.air, change = gain * totalOf(live, "oxygen") - use, lost = draughts(live);
  const next = [...live.tiles.values()].filter((t) => t.state.structure > 0).map((tile) => {
    let speed = (tile.state.linked ? change : -use) - (tile.state.breached ? leak : 0) - (lost.get(key(...tile.position)) ?? 0);
    around(tile.position).forEach((place, i) => {
      const beside = live.tiles.get(key(...place));
      if (!beside || barrierAt(live, tile.position, SIDES[i]!)) return;
      speed += beside.state.structure > 0 ? flow * (beside.state.air - tile.state.air) : -hole;
    });
    return { tile, air: Math.min(1, Math.max(0, tile.state.air + speed * seconds)) };
  });
  // All at once: the order of the tiles changes nothing.
  for (const { tile, air } of next) tile.state.air = air;
}

/** Oxygen of the ship, from 0 to 1: the average of its tiles. */
export function airOf(live: LiveShip): number {
  const tiles = [...live.tiles.values()].filter((t) => t.state.structure > 0);
  return tiles.reduce((sum, t) => sum + t.state.air, 0) / Math.max(1, tiles.length);
}
