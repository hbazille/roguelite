import components from "../../data/components.json";
import type { GameObject } from "../objects";
import { key, type Position } from "./grid";
import type { Cell } from "./ship";

interface Effect {
  does: string;
  /** For each tier: a distance in tiles, or the whole ship. */
  range: (number | "ship")[];
}

const RULES: Record<string, { effect?: Effect } | undefined> = components as Record<string, { effect?: Effect }>;

/** What a component does around it, without taking the tiles. */
export function effectOf({ component, tier = 1 }: GameObject): { does: string; range: number | "ship" } | undefined {
  const effect = RULES[component]?.effect;
  return effect && { does: effect.does, range: effect.range[tier - 1]! };
}

/** Tiles at `range` sides or less of a component, without its own. */
export function tilesAround(cells: Cell[], range: number): Position[] {
  const own = new Set(cells.map((c) => key(c.x, c.y))), area = new Map<string, Position>();
  for (const { x, y } of cells) for (let a = -range; a <= range; a++) for (let b = Math.abs(a) - range; b <= range - Math.abs(a); b++) {
    if (!own.has(key(x + a, y + b))) area.set(key(x + a, y + b), [x + a, y + b]);
  }
  return [...area.values()];
}
