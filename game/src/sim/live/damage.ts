import combat from "../../data/combat.json";
import { around, BOARD, DIRECTIONS, edgeKey, key, type Position, type Shot, type Side, SIDES } from "../ship";
import { chance } from "./chance";
import { driveOf } from "./drive";
import { shootDown } from "./drones";
import { hurtCrew } from "./health";
import { isDamaged, levelOf, shareEnergy } from "./energy";
import type { LiveShip, Tile } from "./live";
import { isBlocked, pastShield, shieldOf } from "./shield";
import { isStanding, machineAt, updateLinks } from "./tiles";
import { t } from "../../text";

/** The tiles a shot hits when it aims at `position`, flying `toward` a side. Empty when there is nothing left to aim at. */
export function landingOf(live: LiveShip, shot: Shot, position: Position, toward: Side): Position[] {
  const [dx, dy] = DIRECTIONS[SIDES.indexOf(toward)]!, along = ([x, y]: Position, steps: number): Position => [x + steps * dx, y + steps * dy];
  const line = (length: number) => Array.from({ length }, (_, i) => i);
  // From the edge, all along the line: once a tile is gone, even the chosen one, the next shot flies through its hole to the one behind.
  const most = Math.max(...BOARD), way = shot.fromEdge ? line(2 * most).map((steps) => along(position, steps - most)) : [position];
  const first = way.find((t) => isStanding(live, t));
  if (!first) return [];
  return line(shot.tiles ?? 1).map((steps) => along(first, steps)).filter((t) => isStanding(live, t));
}

/** The side where a shot that hits several tiles in a line finds the most machines. Nobody has to choose it. */
export function sweepOf(live: LiveShip, shot: Shot, position: Position): Side {
  const worth = (side: Side) => landingOf(live, shot, position, side).reduce((sum, t) => sum + (machineAt(live, t) ? 2 : 1), 0);
  return SIDES.reduce((best, side) => worth(side) > worth(best) ? side : best);
}

/** A shot aimed at a tile reaches the ship. The rules are in docs/weapons.md. Returns why it cannot, or nothing. `toward`: the side it flies to. */
export function hit(live: LiveShip, shot: Shot, position: Position, toward: Side = "south"): string | undefined {
  const places = landingOf(live, shot, position, toward);
  if (!places.length) return t("Nothing left here");
  if (shot.canBeDodged && chance(live, driveOf(live).evasion)) {
    live.events.push({ type: "dodged", position: places[0]!, shot });
    return undefined;
  }
  const left = shot.canBeShotDown ? shootDown(live, shot.canBeShotDown) : 1;
  if (!left) {
    live.events.push({ type: "shot down", position: places[0]!, shot });
    return undefined;
  }
  // It holds, and does all its damage.
  if (left < 1) live.events.push({ type: "resisted", position: places[0]!, shot, part: 1 - left });
  if (isBlocked(live, shot)) {
    live.events.push({ type: "blocked", position: places[0]!, toward, shot });
    return undefined;
  }
  const damage = pastShield(live, shot);
  if (shot.ion) ionize(live, shot.ion, places[0]!);
  for (const place of places) {
    const tile = live.tiles.get(key(...place))!;
    // Told before what it breaks.
    const impact = { type: "impact" as const, position: place, shot, damage, dealt: 0 };
    live.events.push(impact);
    impact.dealt = hurt(live, tile, damage, shot.breaksFloor);
    if (damage) {
      startHazards(live, tile, shot);
      hurtCrew(live, place, damage * (shot.hurtsCrew ?? 0));
    }
  }
  shareEnergy(live);
  return undefined;
}

/** Level by level: turns off the shield, then the machine on the tile once there is no shield. */
function ionize(live: LiveShip, levels: number, position: Position) {
  const machine = machineAt(live, position);
  for (let i = 0; i < levels; i++) {
    if (shieldOf(live).level > 0) live.state.shieldOff.push(combat.ionSeconds);
    else if (machine && levelOf(machine) > 0) machine.state.ionized.push(combat.ionSeconds);
  }
}

/** Sets a tile on fire. */
export function ignite(live: LiveShip, position: Position) {
  const tile = live.tiles.get(key(...position));
  if (!tile || tile.state.structure <= 0) return;
  tile.state.fire = 1;
  live.events.push({ type: "fire", tile });
}

/** By chance, a shot starts a fire or opens a breach where it lands. */
function startHazards(live: LiveShip, tile: Tile, shot: Shot) {
  if (tile.state.structure <= 0) return;
  if (shot.fire && !tile.state.fire && chance(live, shot.fire)) ignite(live, tile.position);
  if (shot.breach && !tile.state.breached && chance(live, shot.breach)) {
    tile.state.breached = true;
    live.events.push({ type: "breach", tile });
  }
}

/** Points that a rocket of this tier takes from a tile: half of it when the hull has the same tier, twice as much for each tier above, half for each below. */
const floorTaken = ({ ship }: LiveShip, { max }: Tile, tier: number) => max * Math.min(1, combat.floorShare * 2 ** (tier - ship.hull));

/** Damages the machine on a tile. With `breaksFloor`, the tier of a rocket, the floor is hit too: nothing else can destroy it. Returns the most points lost. */
export function hurt(live: LiveShip, tile: Tile, damage: number, breaksFloor?: number): number {
  const machine = machineAt(live, tile.position);
  const breakMachine = () => {
    if (!machine || !machine.state.structure) return;
    machine.state.structure = 0;
    machine.state.slots = [];
    machine.state.launched = 0;
    live.events.push({ type: "broken", machine });
  };

  const absorbed = Math.min(damage, machine?.state.structure ?? 0);
  if (machine && absorbed > 0) {
    const wasWhole = !isDamaged(machine);
    if (absorbed === machine.state.structure) breakMachine();
    else {
      machine.state.structure -= absorbed;
      if (wasWhole && isDamaged(machine)) live.events.push({ type: "damaged", machine });
    }
  }
  if (!breaksFloor) return absorbed;
  const torn = Math.min(tile.state.structure, floorTaken(live, tile, breaksFloor)), dealt = Math.max(absorbed, torn);
  tile.state.structure -= torn;
  if (tile.state.structure > 0) return dealt;
  tile.state.fire = 0;
  tile.state.breached = false;
  live.events.push({ type: "lost", tile });
  breakMachine();
  if (machine?.tiles.every((t) => t.state.structure <= 0)) {
    machine.state.aside = true;
    live.state.queue = live.state.queue.filter((index) => index !== machine.index);
    live.events.push({ type: "set aside", machine });
  }
  updateLinks(live);
  return dealt;
}

/**
 * Closes the breach, puts out the fire, mends the walls around, then gives structure back to a tile, and to its machine.
 * A lost tile is laid again, from a tile beside it: everything can be repaired, but a machine in the reserve. Returns why it is refused, or nothing.
 */
export function repair(live: LiveShip, position: Position, points = Infinity): string | undefined {
  const tile = live.tiles.get(key(...position)), isLost = !isStanding(live, position);
  if (!tile || isLost && !around(position).some((t) => isStanding(live, t))) return t("Nothing to hold on to");
  const machine = machineAt(live, position);
  const onTile = Math.min(points, tile.max - tile.state.structure);
  tile.state.structure += onTile;
  if (isLost) {
    tile.state.air = 0;
    updateLinks(live);
    live.events.push({ type: "rebuilt", tile });
  }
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
