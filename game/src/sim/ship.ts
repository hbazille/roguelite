import { type GameObject, type Objects, objectOf } from "./catalog";

/** A ship, as written in the save file. See docs/tiles.md, section 7. */
export interface Ship {
  tiles: { position: Position; states?: string[] }[];
  components: PlacedComponent[];
  /** Walls and doors, on a side of a tile. */
  upgrades: { type: "wall" | "door"; tier: number; position: Position; side: Side; open?: boolean }[];
}

/** In tiles. */
export type Position = [x: number, y: number];
export type Side = "north" | "east" | "south" | "west";
/** In degrees, clockwise. */
export type Rotation = 0 | 90 | 180 | 270;

export interface PlacedComponent {
  id: string;
  /** Top left tile of its rectangle, once turned, even if that tile is free. */
  position: Position;
  rotation: Rotation;
}

export interface Cell {
  x: number;
  y: number;
  type: "ship" | "space";
}

/** Name of a tile in a Set or a Map. */
export const key = (x: number, y: number) => `${x},${y}`;

/** Tiles of a component on the grid of the ship. */
export function cellsOf(object: GameObject, { position: [left, top], rotation }: PlacedComponent): Cell[] {
  const [w, h] = object.size ?? [1, 1];
  return (object.tiles ?? []).map(({ x, y, type }) => {
    const [a, b] = { 0: [x, y], 90: [h - 1 - y, x], 180: [w - 1 - x, h - 1 - y], 270: [y, w - 1 - x] }[rotation] as Position;
    return { x: left + a, y: top + b, type };
  });
}

/** What breaks the building rules: components on each other, without floor, or without the free space they need. Empty when the ship is right. */
export function problems(ship: Ship, objects: Objects): string[] {
  const floor = new Set(ship.tiles.map((t) => key(...t.position))), used = new Map<string, string>(), found: string[] = [];
  for (const component of ship.components) for (const { x, y, type } of cellsOf(objectOf(objects, component.id), component)) {
    const tile = key(x, y), other = used.get(tile);
    if (other) found.push(`${component.id} is on ${other} at ${tile}`);
    if (type === "ship" && !floor.has(tile)) found.push(`${component.id} needs a tile at ${tile}`);
    if (type === "space" && floor.has(tile)) found.push(`${component.id} needs empty space at ${tile}`);
    used.set(tile, component.id);
  }
  return found;
}
