import { edgeKey, key, type Position, type Ship, tilesOf, type Upgrade } from "../src/sim/ship";

/** Walls and doors that one can walk around: the same room is on both sides. */
export function openWalls(ship: Ship): Upgrade[] {
  const closed = new Set(ship.upgrades.map(edgeKey)), room = new Map(ship.tiles.map((t) => [key(...t.position), -1]));
  ship.tiles.forEach(({ position }, number) => {
    const todo = [position];
    while (todo.length) {
      const [x, y] = todo.pop()!;
      if (room.get(key(x, y)) !== -1) continue;
      room.set(key(x, y), number);
      for (const [side, next] of [["north", [x, y - 1]], ["east", [x + 1, y]], ["south", [x, y + 1]], ["west", [x - 1, y]]] as [Upgrade["side"], Position][]) {
        if (!closed.has(edgeKey({ position: [x, y], side }))) todo.push(next);
      }
    }
  });
  return ship.upgrades.filter((u) => {
    const [a, b] = tilesOf(u).map((t) => room.get(key(...t)));
    return a === b;
  });
}
