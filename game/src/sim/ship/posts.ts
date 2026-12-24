import { type Position, tilesOf } from "./grid";
import type { Ship } from "./ship";

/** A pillar on a corner of a tile, where walls and doors meet. In tiles. */
export interface Post {
  position: Position;
  tier: number;
}

/** The pillars of the walls: at each end, turn or crossing, and on each side of a door. Two equal walls in a line need none. */
export function postsOf(ship: Ship): Post[] {
  const corners = new Map<string, { position: Position; walls: { type: string; tier: number; flat: boolean }[] }>();
  for (const upgrade of ship.upgrades) {
    const [, [x, y]] = tilesOf(upgrade), flat = upgrade.side === "north" || upgrade.side === "south";
    for (const position of [[x, y], flat ? [x + 1, y] : [x, y + 1]] as Position[]) {
      const corner = corners.get(position.join()) ?? { position, walls: [] };
      corner.walls.push({ type: upgrade.type, tier: upgrade.tier, flat });
      corners.set(position.join(), corner);
    }
  }
  return [...corners.values()]
    .filter(({ walls: [a, b, c] }) => c || !b || a!.flat !== b.flat || a!.tier !== b.tier || a!.type === "door" || b.type === "door")
    .map(({ position, walls }) => ({ position, tier: Math.max(...walls.map((w) => w.tier)) }));
}
