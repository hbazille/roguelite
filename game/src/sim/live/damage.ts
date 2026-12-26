import combat from "../../data/combat.json";
import { around, BOARD, DIRECTIONS, edgeKey, key, type Position, type Shot, type Side, SIDES } from "../ship";
import { chance } from "./chance";
import { hurtCrew } from "./health";
import { isDamaged, isImmune, levelOf, shareEnergy } from "./energy";
import type { LiveShip, Tile } from "./live";
import { isBlocked, pastShield } from "./shield";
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

/** What a shot does where it lands, once nothing stopped it on its way. */
export function strike(live: LiveShip, shot: Shot, position: Position, toward: Side) {
  const places = landingOf(live, shot, position, toward), [first] = places;
  if (!first) return;
  if (isBlocked(live, shot)) {
    live.events.push({ type: shot.ion ? "shield ionized" : "blocked", position: first, toward, shot });
    for (let i = 0; i < (shot.ion ?? 0); i++) live.state.shieldOff.push(combat.ionSeconds);
    return;
  }
  const damage = pastShield(live, shot);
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
  if (shot.ion) ionize(live, shot.ion, first);
  shareEnergy(live);
}

/** Turns off some levels of the machine on a tile, for a moment. */
function ionize(live: LiveShip, levels: number, position: Position) {
  const machine = machineAt(live, position);
  if (machine && isImmune(machine)) return live.events.push({ type: "immune", position });
  for (let i = 0; i < levels; i++) if (machine && levelOf(machine) > 0) machine.state.ionized.push(combat.ionSeconds);
  return undefined;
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

/** Part of a tile that a rocket takes, from 0 to 1: half of it when the hull has the same tier, twice as much for each tier above, half for each below. */
export const floorShareOf = (rocket: number, hull: number) => Math.min(1, combat.floorShare * 2 ** (rocket - hull));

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
  const torn = Math.min(tile.state.structure, tile.max * floorShareOf(breaksFloor, live.ship.hull)), dealt = Math.max(absorbed, torn);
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
