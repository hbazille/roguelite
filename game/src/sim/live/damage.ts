import combat from "../../data/combat.json";
import { BOARD, DIRECTIONS, edgeKey, key, type Position, type Shot, type Side, SIDES } from "../ship";
import { chance } from "./chance";
import { driveOf } from "./drive";
import { shootDown } from "./drones";
import { levelOf, shareEnergy } from "./energy";
import type { LiveShip, Tile } from "./live";
import { shieldOf } from "./shield";
import { isStanding, updateLinks } from "./tiles";

/** The tiles a shot hits when it aims at `position`, flying `toward` a side. Empty when there is nothing left to aim at. */
export function landingOf(live: LiveShip, shot: Shot, position: Position, toward: Side): Position[] {
  if (!isStanding(live, position)) return [];
  const [dx, dy] = DIRECTIONS[SIDES.indexOf(toward)]!, along = ([x, y]: Position, steps: number): Position => [x + steps * dx, y + steps * dy];
  const line = (length: number) => Array.from({ length }, (_, i) => i);
  // From the target back to the edge: the last tile found is the first one on its way.
  const behind = shot.fromEdge ? line(Math.max(...BOARD)).findLast((steps) => isStanding(live, along(position, -steps))) ?? 0 : 0;
  const first = along(position, -behind);
  return line(shot.tiles ?? 1).map((steps) => along(first, steps)).filter((t) => isStanding(live, t));
}

/** A shot aimed at a tile reaches the ship. The rules are in docs/weapons.md. Returns why it cannot, or nothing. `toward`: the side it flies to. */
export function hit(live: LiveShip, shot: Shot, position: Position, toward: Side = "south"): string | undefined {
  const places = landingOf(live, shot, position, toward);
  if (!places.length) return "Nothing left here";
  if (shot.canBeDodged && chance(live, driveOf(live).evasion)) {
    live.events.push({ type: "dodged", position: places[0]!, shot });
    return undefined;
  }
  if (shot.canBeShotDown && shootDown(live)) {
    live.events.push({ type: "shot down", position: places[0]!, shot });
    return undefined;
  }
  const damage = Math.max(0, (shot.damage ?? 0) - (shot.ignoresShield ? 0 : shieldOf(live).level));
  if (shot.ion) ionize(live, shot.ion, places[0]!);
  for (const place of places) {
    const tile = live.tiles.get(key(...place))!;
    live.events.push({ type: "impact", position: place, shot, damage });
    hurt(live, tile, damage);
    if (damage) startHazards(live, tile, shot);
  }
  shareEnergy(live);
  return undefined;
}

/** Level by level: turns off the shield, then the machine on the tile once there is no shield. */
function ionize(live: LiveShip, levels: number, position: Position) {
  const machine = live.machineOn.get(key(...position));
  for (let i = 0; i < levels; i++) {
    if (shieldOf(live).level > 0) live.state.shieldOff.push(combat.ionSeconds);
    else if (machine && levelOf(machine) > 0) machine.state.ionized.push(combat.ionSeconds);
  }
}

/** By chance, a shot starts a fire or opens a breach where it lands. */
function startHazards(live: LiveShip, tile: Tile, shot: Shot) {
  if (tile.state.structure <= 0) return;
  if (shot.fire && !tile.state.fire && chance(live, shot.fire)) {
    tile.state.fire = 1;
    live.events.push({ type: "fire", tile });
  }
  if (shot.breach && !tile.state.breached && chance(live, shot.breach)) {
    tile.state.breached = true;
    live.events.push({ type: "breach", tile });
  }
}

/** A machine protects the floor under it: it takes the damage first, and what is left goes to the tile. */
export function hurt(live: LiveShip, tile: Tile, damage: number) {
  const machine = live.machineOn.get(key(...tile.position));
  const breakMachine = () => {
    if (!machine || !machine.state.structure) return;
    machine.state.structure = 0;
    machine.state.items = [];
    live.events.push({ type: "broken", machine });
  };

  const absorbed = Math.min(damage, machine?.state.structure ?? 0);
  if (machine && absorbed > 0) {
    if (absorbed === machine.state.structure) breakMachine();
    else machine.state.structure -= absorbed;
  }
  if (damage <= absorbed) return;
  tile.state.structure = Math.max(0, tile.state.structure - (damage - absorbed));
  if (tile.state.structure > 0) return;
  tile.state.fire = 0;
  tile.state.breached = false;
  live.events.push({ type: "lost", tile });
  breakMachine();
  updateLinks(live);
}

/**
 * Closes the breach, puts out the fire, mends the walls around, then gives structure back to a tile, and to its machine.
 * What is gone cannot be repaired. Returns why it is refused, or nothing.
 */
export function repair(live: LiveShip, position: Position, points = Infinity): string | undefined {
  if (!isStanding(live, position)) return "Nothing left to repair";
  const tile = live.tiles.get(key(...position))!, machine = live.machineOn.get(key(...position));
  const onTile = Math.min(points, tile.max - tile.state.structure);
  tile.state.structure += onTile;
  tile.state.fire = 0;
  tile.state.breached = false;
  for (const side of SIDES) {
    const barrier = live.barriers.get(edgeKey({ position, side }));
    if (barrier) barrier.state.heat = 0;
  }
  if (machine?.tiles.every((t) => t.state.structure > 0)) {
    machine.state.structure = Math.min(machine.spec.structure, machine.state.structure + points - onTile);
  }
  shareEnergy(live);
  return undefined;
}
