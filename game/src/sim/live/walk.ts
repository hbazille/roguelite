import { around, edgeKey, key, type Position, SIDES } from "../ship";
import { isAlive } from "./health";
import type { LiveShip, Machine, Member } from "./live";
import { isHeld, isStanding } from "./tiles";

/** The crew walks on the floor, not on the machines. */
export const isWalkable = (live: LiveShip, position: Position) => isStanding(live, position) && !live.machineOn.has(key(...position));

const barrierBetween = (live: LiveShip, position: Position, side: number) => {
  const barrier = live.barriers.get(edgeKey({ position, side: SIDES[side]! }));
  return barrier && isHeld(live, barrier) ? barrier : undefined;
};

/** The tile and those beside it that can be touched: with no wall nor door between. */
export const atHand = (live: LiveShip, position: Position): Position[] => [position, ...around(position).filter((_, i) => !barrierBetween(live, position, i))];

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

/** Sends someone to a tile, or beside the machine or the hole that is there. Returns why it is refused, or nothing. */
export function walk(live: LiveShip, member: Member, to: Position): string | undefined {
  const { state, name } = member, machine: Machine | undefined = live.machineOn.get(key(...to));
  if (!isAlive(member)) return `${name} is dead`;
  if (!live.tiles.has(key(...to))) return "Not on the ship";
  const taken = new Set(live.crew.filter((m) => m !== member && isAlive(m)).map((m) => key(...(m.state.path.at(-1) ?? m.state.position))));
  const goals = new Set((machine?.tiles.map((t) => t.position) ?? [to]).map((t) => key(...t))), isBeside = machine || !isStanding(live, to);
  const isGoal = (tile: Position) => goals.has(key(...tile));
  const suits = (tile: Position) => !taken.has(key(...tile)) && (isBeside ? atHand(live, tile).slice(1).some(isGoal) : isGoal(tile));
  // Halfway to a tile, it finishes its step first.
  const [step] = state.moved > 0 ? state.path : [], path = wayTo(live, step ?? state.position, suits);
  if (!path) return `${name} cannot get there`;
  state.path = step ? [step, ...path] : path;
  state.station = machine?.index;
  state.work = 0;
  return undefined;
}
