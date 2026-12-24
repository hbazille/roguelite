import { type Objects, objectOf } from "../objects";
import { around, edgeKey, groupsOf, key, largestOf, type Position, SIDES } from "./grid";
import { cellsOf, type PlacedComponent, type Ship } from "./ship";

/**
 * What the crew cannot reach on foot. They walk on the tiles without a machine and pass through doors, never through walls.
 * A machine is used from a free tile beside it, with no wall nor door between them.
 */
export function outOfReach(ship: Ship, objects: Objects): { tiles: Position[]; components: PlacedComponent[] } {
  const machines = ship.components.map((component) => ({
    component,
    tiles: cellsOf(objectOf(objects, component.id), component).filter((c) => c.type === "ship").map((c): Position => [c.x, c.y]),
  }));
  const taken = new Set(machines.flatMap(({ tiles }) => tiles.map((t) => key(...t))));
  const free = ship.tiles.map((t) => t.position).filter((t) => !taken.has(key(...t)));
  const upgrades = new Map(ship.upgrades.map((u) => [edgeKey(u), u.type]));

  const main = new Set(largestOf(groupsOf(free, (position, _, side) => upgrades.get(edgeKey({ position, side })) !== "wall")).map((t) => key(...t)));
  const isUsable = (position: Position) => around(position).some((next, i) => main.has(key(...next)) && !upgrades.has(edgeKey({ position, side: SIDES[i]! })));
  return {
    tiles: free.filter((t) => !main.has(key(...t))),
    components: machines.filter(({ tiles }) => !tiles.some(isUsable)).map((m) => m.component),
  };
}
