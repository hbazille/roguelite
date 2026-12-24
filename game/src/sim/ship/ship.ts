import type { GameObject } from "../objects";

/** A ship, as written in the save file. Unknown fields are ignored and missing ones get a default value,
 *  so that adding a property later breaks nothing. */
export interface Ship {
  tiles: { position: Position; states?: string[] }[];
  components: PlacedComponent[];
  upgrades: Upgrade[];
  /** Tier of the hull, 1 when it was never upgraded. */
  hull?: number;
}

/** A wall or a door, on a side of a tile. Between two tiles, it is stored once only. */
export interface Upgrade extends Edge {
  type: "wall" | "door";
  tier: number;
  open?: boolean;
}

/** A side of a tile. The same side has two names: north of a tile is south of the one above. */
export interface Edge {
  position: Position;
  side: Side;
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

/** A direction of the drawing of a component, on the grid of the ship. */
export function turnedBy([x, y]: Position, rotation: Rotation): Position {
  return { 0: [x, y], 90: [-y, x], 180: [-x, -y], 270: [y, -x] }[rotation] as Position;
}

/** Width and height of a component once turned, in tiles. */
export function sizeOf(object: GameObject, rotation: Rotation): [width: number, height: number] {
  const [w, h] = object.size ?? [1, 1];
  return rotation % 180 ? [h, w] : [w, h];
}

/** The two tiles of an edge. The first one is above, or on the left. */
export function tilesOf({ position: [x, y], side }: Edge): [Position, Position] {
  switch (side) {
    case "north": return [[x, y - 1], [x, y]];
    case "south": return [[x, y], [x, y + 1]];
    case "west": return [[x - 1, y], [x, y]];
    case "east": return [[x, y], [x + 1, y]];
  }
}

/** Name of an edge, the same for its two sides. */
export const edgeKey = (edge: Edge) => tilesOf(edge).map((t) => key(...t)).join("|");
