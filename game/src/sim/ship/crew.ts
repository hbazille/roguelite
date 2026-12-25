import { isReactor, type Objects, objectOf } from "../objects";
import { around, edgeKey, groupsOf, key, largestOf, type Position, SIDES } from "./grid";
import { cellsOf, type PlacedComponent, type Ship } from "./ship";

/** What stands on the ship: its machines with their tiles, the tiles without any, and the walls and doors by edge. */
function layoutOf(ship: Ship, objects: Objects) {
  const machines = ship.components.map((component) => ({
    component,
    tiles: cellsOf(objectOf(objects, component.id), component).filter((c) => c.type === "ship").map((c): Position => [c.x, c.y]),
  }));
  const taken = new Set(machines.flatMap(({ tiles }) => tiles.map((t) => key(...t))));
  const free = ship.tiles.map((t) => t.position).filter((t) => !taken.has(key(...t)));
  return { machines, free, upgrades: new Map(ship.upgrades.map((u) => [edgeKey(u), u.type])) };
}

/** The machines that nobody can use from these tiles: none is beside, without a wall between them. A reactor needs nobody. */
function unusedFrom(free: Position[], objects: Objects, { machines, upgrades }: ReturnType<typeof layoutOf>): PlacedComponent[] {
  const from = new Set(free.map((t) => key(...t)));
  const isUsable = (position: Position) => around(position)
    .some((next, i) => from.has(key(...next)) && upgrades.get(edgeKey({ position, side: SIDES[i]! })) !== "wall");
  return machines.filter(({ component, tiles }) => !isReactor(objectOf(objects, component.id)) && !tiles.some(isUsable)).map((m) => m.component);
}

/** The machines that cannot be used from any tile of the ship, wherever the crew is. */
export function withoutAccess(ship: Ship, objects: Objects): PlacedComponent[] {
  const layout = layoutOf(ship, objects);
  return unusedFrom(layout.free, objects, layout);
}

/**
 * What the crew cannot reach on foot. They walk on the tiles without a machine and pass through doors, never through walls.
 * A machine is used from a free tile beside it, even through a door, never through a wall.
 */
export function outOfReach(ship: Ship, objects: Objects): { tiles: Position[]; components: PlacedComponent[] } {
  const layout = layoutOf(ship, objects), { free, upgrades } = layout;
  const main = largestOf(groupsOf(free, (position, _, side) => upgrades.get(edgeKey({ position, side })) !== "wall"));
  const reached = new Set(main.map((t) => key(...t)));
  return { tiles: free.filter((t) => !reached.has(key(...t))), components: unusedFrom(main, objects, layout) };
}
