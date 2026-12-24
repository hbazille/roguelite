import { Graphics } from "pixi.js";
import { type Edge, key, type Point, type Position } from "../../sim/ship";
import { ALERT, DEEP, GLASS } from "../colors";
import { TILE } from "../objects";
import { MIDDLES } from "./shipView";

interface Spot { x: number; y: number }

/** Each side of a tile: the tile beside it, then its line, in tiles. */
const LINES = [[0, -1, 0, 0, 1, 0], [1, 0, 1, 0, 1, 1], [0, 1, 1, 1, 0, 1], [-1, 0, 0, 1, 0, 0]] as const;

/** What is drawn over the ship to show what is pointed at, chosen or refused. Positions are in tiles. */
export class Marks {
  /** Colors on the tiles, under what is in hand. */
  readonly below = new Graphics();
  /** Lines, above everything. */
  readonly above = new Graphics();

  clear() {
    this.below.clear();
    this.above.clear();
  }

  fill(spots: Spot[], color: string, alpha: number) {
    for (const { x, y } of spots) this.below.rect(x * TILE, y * TILE, TILE, TILE);
    this.below.fill({ color, alpha });
  }

  /** Around a group of tiles, not between them. */
  outline(spots: Spot[], color: string, width: number) {
    const own = new Set(spots.map((s) => key(s.x, s.y)));
    for (const [thickness, tint] of [[width + 7, DEEP], [width, color]] as const) {
      for (const { x, y } of spots) for (const [dx, dy, x1, y1, x2, y2] of LINES) {
        if (!own.has(key(x + dx, y + dy))) this.above.moveTo((x + x1) * TILE, (y + y1) * TILE).lineTo((x + x2) * TILE, (y + y2) * TILE);
      }
      this.above.stroke({ width: thickness, color: tint, cap: "round" });
    }
  }

  /** The tiles that a shot would hit. */
  target(tiles: Position[]) {
    const spots = tiles.map(([x, y]) => ({ x, y }));
    this.fill(spots, ALERT, .35);
    this.outline(spots, ALERT, 6);
  }

  /** From a point to another, in tiles, with its head at the end. */
  arrow(from: Point, to: Point, color: string, alpha = 1) {
    const turn = Math.atan2(to.y - from.y, to.x - from.x), wing = (side: number) =>
      [(to.x - Math.cos(turn + side * .6) * .6) * TILE, (to.y - Math.sin(turn + side * .6) * .6) * TILE] as const;
    for (const [width, tint] of [[32, DEEP], [18, color]] as const) {
      this.above.moveTo(from.x * TILE, from.y * TILE).lineTo(to.x * TILE, to.y * TILE);
      this.above.moveTo(...wing(1)).lineTo(to.x * TILE, to.y * TILE).lineTo(...wing(-1));
      this.above.stroke({ width, color: tint, alpha, cap: "round", join: "round" });
    }
  }

  /** Around a wall or a door. */
  edge({ position: [x, y], side }: Edge, color: string, width: number) {
    const middle = MIDDLES[side], flat = side === "north" || side === "south", [w, h] = flat ? [TILE + 12, 44] : [44, TILE + 12];
    this.above.roundRect((x + middle.x) * TILE - w / 2, (y + middle.y) * TILE - h / 2, w, h, 14).stroke({ width, color });
  }

  /** A tile that breaks a rule. */
  cross([x, y]: Position) {
    this.below.rect(x * TILE, y * TILE, TILE, TILE).fill({ color: ALERT, alpha: .35 });
    const left = (x + .32) * TILE, right = (x + .68) * TILE, top = (y + .32) * TILE, bottom = (y + .68) * TILE;
    for (const [width, color] of [[24, DEEP], [12, ALERT]] as const) {
      this.above.moveTo(left, top).lineTo(right, bottom).moveTo(right, top).lineTo(left, bottom).stroke({ width, color, cap: "round" });
    }
  }

  /** The tiles where a component acts. */
  effect(tiles: Position[]) {
    for (const [x, y] of tiles) this.below.roundRect(x * TILE + 10, y * TILE + 10, TILE - 20, TILE - 20, 18);
    this.below.fill({ color: "#FF7DB8", alpha: .28 });
  }

  /** A place for a new tile. */
  free([x, y]: Position) {
    const cx = (x + .5) * TILE, cy = (y + .5) * TILE;
    this.below.roundRect(x * TILE + 12, y * TILE + 12, TILE - 24, TILE - 24, 16).fill({ color: GLASS, alpha: .08 });
    this.below.moveTo(cx - 16, cy).lineTo(cx + 16, cy).moveTo(cx, cy - 16).lineTo(cx, cy + 16);
    this.below.stroke({ width: 8, color: GLASS, alpha: .7, cap: "round" });
  }
}
