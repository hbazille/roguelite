import type { GameObject } from "../objects";
import type { Edge, Position, Rotation } from "./grid";

/** A ship, as written in the save file. */
export interface Ship {
  tiles: { position: Position; states?: string[] }[];
  components: PlacedComponent[];
  upgrades: Upgrade[];
  /** Tier of the hull. */
  hull: number;
}

/** A wall or a door, on a side of a tile. Between two tiles, it is stored once only. A door can also be in the hull, between a tile and space. */
export interface Upgrade extends Edge {
  type: "wall" | "door";
  tier: number;
  open?: boolean;
}

export interface PlacedComponent {
  id: string;
  /** Top left tile of its rectangle, once turned, even if that tile is free. */
  position: Position;
  rotation: Rotation;
}

/** A tile taken by a component: in the ship, or in space. */
export interface Cell {
  x: number;
  y: number;
  type: "ship" | "space";
}

/** Tiles of a component on the grid of the ship. */
export function cellsOf(object: GameObject, { position: [left, top], rotation }: PlacedComponent): Cell[] {
  const [w, h] = object.size ?? [1, 1];
  return (object.tiles ?? []).map(({ x, y, type }) => {
    const [a, b] = { 0: [x, y], 90: [h - 1 - y, x], 180: [w - 1 - x, h - 1 - y], 270: [y, w - 1 - x] }[rotation] as Position;
    return { x: left + a, y: top + b, type };
  });
}

/** Width and height of a component once turned, in tiles. */
export function sizeOf(object: GameObject, rotation: Rotation): [width: number, height: number] {
  const [w, h] = object.size ?? [1, 1];
  return rotation % 180 ? [h, w] : [w, h];
}
