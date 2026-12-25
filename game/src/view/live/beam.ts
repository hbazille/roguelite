import type { Graphics } from "pixi.js";
import type { Point } from "../../sim/ship";
import { ALERT, INK, PAPER } from "../colors";
import { TILE } from "../objects";

/** Longer than any view: a beam that leaves or arrives is cut by the edge of the view. */
export const ENDLESS = 80;
/** Part of its time that a beam takes to reach its end, and when it starts to fade. */
const GROWS = .15, FADES = .75;
/** Width of each layer, from the outline to the core, in parts of the beam. */
const LAYERS = [[1.45, INK], [1, ALERT], [.62, "#FFB9A8"], [.3, PAPER]] as const;

/** A laser: one line from a point to another, in tiles. `t`: 0 when it starts, 1 when it is over. A better one is wider. */
export function drawBeam(on: Graphics, from: Point, to: Point, tier: number, t: number) {
  const reach = Math.min(1, t / GROWS), left = Math.min(1, (1 - t) / (1 - FADES)), width = (16 + 6 * tier) * left * (1 + .12 * Math.sin(t * 60));
  const end = { x: from.x + (to.x - from.x) * reach, y: from.y + (to.y - from.y) * reach };
  if (width <= 0) return;
  for (const [part, color] of LAYERS) {
    on.moveTo(from.x * TILE, from.y * TILE).lineTo(end.x * TILE, end.y * TILE).stroke({ width: width * part, color, cap: "round" });
  }
}
