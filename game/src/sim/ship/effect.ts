import type { GameObject } from "../objects";
import { key, type Position } from "./grid";
import type { Cell } from "./ship";
import { type Effect, specOf } from "./spec";

/** What a component does around it, without taking the tiles. */
export const effectOf = (object: GameObject): Effect | undefined => specOf(object).effect;

/** Tiles at `range` sides or less of a component, without its own. */
export function tilesAround(cells: Cell[], range: number): Position[] {
  const own = new Set(cells.map((c) => key(c.x, c.y))), area = new Map<string, Position>();
  for (const { x, y } of cells) for (let a = -range; a <= range; a++) for (let b = Math.abs(a) - range; b <= range - Math.abs(a); b++) {
    if (!own.has(key(x + a, y + b))) area.set(key(x + a, y + b), [x + a, y + b]);
  }
  return [...area.values()];
}
