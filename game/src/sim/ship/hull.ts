import { type Objects, objectOf } from "../objects";
import { cellsOf, key, type Position, type Ship } from "./ship";

/** One image of the plain hull. `x`, `y` is its center, in tiles. The top of the image faces space before the turn. */
export interface HullPiece {
  id: string;
  x: number;
  y: number;
  /** Quarter turns, clockwise. */
  turn: number;
}

/** North, east, south, west: the index is the number of quarter turns. */
const SIDES: Position[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const modulo = (a: number, b: number) => ((a % b) + b) % b;

/** The plain hull around a ship, from bottom to top. There is none in front of the nozzles of an engine. */
export function hullOf(ship: Ship, objects: Objects): HullPiece[] {
  const outside = new Map<string, string>();
  for (const component of ship.components) {
    const object = objectOf(objects, component.id);
    for (const { x, y, type } of cellsOf(object, component)) if (type === "space") outside.set(key(x, y), object.family);
  }
  return hullAround(ship.tiles.map((t) => t.position), outside);
}

/** `outside`: family of the component on each used tile in space. */
export function hullAround(tiles: Position[], outside: ReadonlyMap<string, string>): HullPiece[] {
  const floor = new Set(tiles.map(([x, y]) => key(x, y))), pieces: HullPiece[] = [];
  const isFloor = (x: number, y: number) => floor.has(key(x, y));
  const put = (id: string, x: number, y: number, turn: number) => pieces.push({ id, x, y, turn });

  // At each corner of a tile, the sides that start there: those with a hull, and those left open behind a nozzle.
  interface Corner { x: number; y: number; turns: number[] }
  const ends = new Map<string, Corner>(), posts = new Map<string, Corner>();

  for (const [x, y] of [...tiles].sort((a, b) => a[0] - b[0] || a[1] - b[1])) SIDES.forEach(([dx, dy], turn) => {
    if (isFloor(x + dx, y + dy)) return;
    const neighbor = outside.get(key(x + dx, y + dy)), open = neighbor === "thruster";
    // An inner corner covers a part of the side: no window there, nor under a gun.
    const bend = [-1, 1].some((side) => isFloor(x + dx - side * dy, y + dy + side * dx));
    const decor = { 0: "hull_window", 2: "hull_vent" }[modulo(x + y, 4)] ?? "hull";
    put(open ? "hull_lip" : bend || neighbor ? "hull" : decor, x + .5 + dx / 2, y + .5 + dy / 2, turn);
    for (const side of [-1, 1]) {
      const cx = x + (1 + dx - side * dy) / 2, cy = y + (1 + dy + side * dx) / 2, corners = open ? posts : ends;
      const corner = corners.get(key(cx, cy)) ?? { x: cx, y: cy, turns: [] };
      corner.turns.push(turn);
      corners.set(key(cx, cy), corner);
    }
  });

  for (const { x, y, turns } of posts.values()) if (new Set(turns).size > 1) put("hull_post", x, y, 0);
  for (const { x, y, turns } of ends.values()) {
    // The four tiles around the corner, from the bottom left, clockwise.
    const around = [isFloor(x - 1, y), isFloor(x - 1, y - 1), isFloor(x, y - 1), isFloor(x, y)];
    if (turns.length === 1) put("hull_end", x, y, turns[0]!);
    else if (around.filter(Boolean).length === 3) put("hull_corner_inner", x, y, modulo(around.indexOf(false) - 2, 4));
    else if (turns[0] !== turns[1] || turns.length > 2) around.forEach((there, i) => there && put("hull_corner", x, y, i));
  }
  return pieces;
}
