import { isReactor } from "../objects";
import { around, edgeKey, key, type Position, SIDES } from "../ship";
import { isAlive } from "./health";
import type { LiveShip, Machine, Member } from "./live";
import { isHeld, isStanding } from "./tiles";
import { t } from "../../text";

/** The crew walks on the floor, not on the machines. */
export const isWalkable = (live: LiveShip, position: Position) => isStanding(live, position) && !live.machineOn.has(key(...position));

const barrierBetween = (live: LiveShip, position: Position, side: number) => {
  const barrier = live.barriers.get(edgeKey({ position, side: SIDES[side]! }));
  return barrier && isHeld(live, barrier) ? barrier : undefined;
};

/** The tile and those beside it that can be touched. Nothing through a wall; through a door, only a machine: nobody can stand on its tile. */
export const atHand = (live: LiveShip, position: Position): Position[] => [position, ...around(position).filter((next, i) => {
  const barrier = barrierBetween(live, position, i);
  return !barrier || barrier.upgrade.type === "door" && live.machineOn.has(key(...next));
})];

/** The shortest way on foot to a tile that suits, without the first one. Through doors, never through walls. */
function wayTo(live: LiveShip, from: Position, suits: (tile: Position) => boolean): Position[] | undefined {
  const paths = new Map<string, Position[]>([[key(...from), []]]), todo = [from];
  for (const tile of todo) {
    const path = paths.get(key(...tile))!;
    if (suits(tile)) return path;
    around(tile).forEach((next, i) => {
      if (paths.has(key(...next)) || !isWalkable(live, next) || barrierBetween(live, tile, i)?.upgrade.type === "wall") return;
      paths.set(key(...next), [...path, next]);
      todo.push(next);
    });
  }
  return undefined;
}

/** The tiles to go through to reach a tile, or a place beside the machine or the hole that is there. A text says why there is no way. */
export function routeTo(live: LiveShip, member: Member, to: Position): Position[] | string {
  const { state, name } = member, machine: Machine | undefined = live.machineOn.get(key(...to)), tile = live.tiles.get(key(...to));
  if (!isAlive(member)) return t("{name} is dead", { name });
  if (!tile) return t("Not on the ship");
  const taken = new Set(live.crew.filter((m) => m !== member && isAlive(m)).map((m) => key(...(m.state.path.at(-1) ?? m.state.position))));
  // Halfway to a tile, it finishes its step first.
  const [step] = state.moved > 0 ? state.path : [], isBeside = machine || !isStanding(live, to);
  const reach = (goals: Position[]) => {
    const names = new Set(goals.map((t) => key(...t))), isGoal = (place: Position) => names.has(key(...place));
    return wayTo(live, step ?? state.position, (place) => !taken.has(key(...place)) && (isBeside ? atHand(live, place).slice(1).some(isGoal) : isGoal(place)));
  };
  // A fire, a breach or a hole is on one tile of the machine: beside this one first.
  const isUrgent = tile.state.fire > 0 || tile.state.breached || tile.state.structure <= 0;
  if (machine && isReactor(machine.object) && !isUrgent) return t("Nobody can work on a reactor");
  const path = (isUrgent || !machine ? reach([to]) : undefined) ?? (machine && reach(machine.tiles.map((t) => t.position)));
  if (!path) return t("{name} cannot get there", { name });
  return step ? [step, ...path] : path;
}

/** Sends someone to a tile, or beside the machine or the hole that is there. Returns why it is refused, or nothing. */
export function walk(live: LiveShip, member: Member, to: Position): string | undefined {
  const route = routeTo(live, member, to);
  if (typeof route === "string") return route;
  Object.assign(member.state, { path: route, station: live.machineOn.get(key(...to))?.index, work: 0 });
  return undefined;
}
