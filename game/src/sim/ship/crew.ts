import { type Objects, objectOf } from "../objects";
import { cellsOf, edgeKey, key, type PlacedComponent, type Position, type Ship } from "./ship";

const NEXT: Position[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/**
 * What the crew cannot reach on foot. They walk on the tiles without a machine and pass through doors, never through walls.
 * A machine is used from a free tile beside it, with no wall nor door between them.
 */
export function outOfReach(ship: Ship, objects: Objects): { tiles: Position[]; components: PlacedComponent[] } {
  const machines = ship.components.map((component) => ({ component, cells: cellsOf(objectOf(objects, component.id), component).filter((c) => c.type === "ship") }));
  const taken = new Set(machines.flatMap(({ cells }) => cells.map((c) => key(c.x, c.y))));
  const free = ship.tiles.map((t) => t.position).filter((t) => !taken.has(key(...t))), isFree = new Set(free.map((t) => key(...t)));
  const upgrades = new Map(ship.upgrades.map((u) => [edgeKey(u), u.type])), sides = ["north", "east", "south", "west"] as const;
  /** Free tiles beside a tile, and what is on the way. */
  const beside = (position: Position) => NEXT.map(([dx, dy], i) => ({ tile: [position[0] + dx, position[1] + dy] as Position, by: upgrades.get(edgeKey({ position, side: sides[i]! })) })).filter(({ tile }) => isFree.has(key(...tile)));

  let main = new Set<string>();
  const seen = new Set<string>();
  for (const start of free) {
    const group = new Set<string>(), todo = [start];
    while (todo.length) {
      const tile = todo.pop()!;
      if (seen.has(key(...tile))) continue;
      seen.add(key(...tile));
      group.add(key(...tile));
      for (const { tile: next, by } of beside(tile)) if (by !== "wall") todo.push(next);
    }
    if (group.size > main.size) main = group;
  }
  return {
    tiles: free.filter((t) => !main.has(key(...t))),
    components: machines.filter(({ cells }) => !cells.some((c) => beside([c.x, c.y]).some(({ tile, by }) => !by && main.has(key(...tile))))).map((m) => m.component),
  };
}
