import { type Barrier, isHeld, type LiveShip, type Machine } from "../../sim/live";
import { cellsOf, edgeKey, edgeNear, key, type Point } from "../../sim/ship";

/** The machine of each tile, those in space included. */
export const machinesAt = (live: LiveShip): ReadonlyMap<string, Machine> =>
  new Map(live.machines.flatMap((m) => cellsOf(m.object, m.placed).map((c): [string, Machine] => [key(c.x, c.y), m])));

/** The door that a point means. */
export function doorIn(live: LiveShip, point: Point): Barrier | undefined {
  const edge = edgeNear(point), barrier = edge && live.barriers.get(edgeKey(edge));
  return barrier?.upgrade.type === "door" && isHeld(live, barrier) ? barrier : undefined;
}
