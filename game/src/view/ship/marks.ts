import { Graphics } from "pixi.js";
import { type Edge, key, type Point, type Position } from "../../sim/ship";
import { ALERT, DEEP, GLASS, GOLD, GOOD } from "../colors";
import { TILE } from "../objects";
import { MIDDLES } from "./shipView";

/** An arrow head that points ahead, and the space between two of them, in tiles. */
const HEAD = [[.26, 0], [-.2, .3], [-.07, 0], [-.2, -.3]] as const, GAP = .52;
/** A large arrow that points down, from its tip, in tiles. */
const ARROW = [[0, 0], [.36, .36], [.15, .36], [.15, .8], [-.15, .8], [-.15, .36], [-.36, .36]] as const;

/** Larger than any view, in pixels. */
const ENDLESS = 200 * TILE;

interface Spot { x: number; y: number }

/** Where the player should look on a ship: tiles, or a wall or a door. */
export interface Hint { tiles?: readonly Position[]; edge?: Edge }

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

  /** Shows where to act: a color that beats with `seconds`, and a large arrow above. */
  hint({ tiles = [], edge }: Hint, seconds: number) {
    const spots = tiles.map(([x, y]) => ({ x, y })), beat = .5 + .5 * Math.sin(seconds * 3.5);
    if (spots.length) {
      this.fill(spots, GOLD, .1 + .16 * beat);
      this.outline(spots, GOLD, 9 + 3 * beat);
      const columns = spots.map((s) => s.x);
      this.arrow({ x: (Math.min(...columns) + Math.max(...columns) + 1) / 2, y: Math.min(...spots.map((s) => s.y)) }, beat);
    }
    if (!edge) return;
    const { x, y } = MIDDLES[edge.side];
    this.edge(edge, DEEP, 18 + 3 * beat);
    this.edge(edge, GOLD, 9 + 3 * beat);
    this.arrow({ x: edge.position[0] + x, y: edge.position[1] + y - (y === .5 ? .5 : .15) }, beat);
  }

  /** An arrow that points down to a place, and jumps with `beat`, from 0 to 1. */
  private arrow({ x, y }: Point, beat: number) {
    const tip = y - .12 - .22 * beat;
    this.above.poly(ARROW.flatMap(([aside, up]) => [(x + aside) * TILE, (tip - up) * TILE])).fill(GOLD).stroke({ width: 10, color: DEEP, join: "round" });
  }

  /** Darkens everything, before what matters is drawn. */
  shade() {
    this.below.rect(-ENDLESS, -ENDLESS, ENDLESS * 2, ENDLESS * 2).fill({ color: DEEP, alpha: .5 });
  }

  /** A band from the edge of a tile to another one in the same line. */
  lane([x, y]: Position, [toX, toY]: Position, color: string, alpha: number) {
    const [dx, dy] = [Math.sign(toX - x), Math.sign(toY - y)], [startX, startY] = [x + .5 + dx * .5, y + .5 + dy * .5];
    this.above.moveTo(startX * TILE, startY * TILE).lineTo((toX + .5) * TILE, (toY + .5) * TILE).stroke({ width: TILE * .62, color, alpha });
  }

  /** Arrow heads in a row that fly to a tile, larger and clearer as they come close. `moved`: tiles that they went through. */
  way(end: Point, [dx, dy]: Readonly<Position>, { count, color, alpha, moved }: { count: number; color: string; alpha: number; moved: number }) {
    for (let i = 0; i < count; i++) {
      // The last one leaves as the first one appears.
      const step = i + (count > 1 ? moved / GAP % 1 : 0), near = (step + 1) / count, away = .8 + (count - 1 - step) * GAP, size = .7 + .3 * Math.min(1, near);
      const points = HEAD.flatMap(([ahead, aside]) =>
        [(end.x + dx * (ahead * size - away) - dy * aside * size) * TILE, (end.y + dy * (ahead * size - away) + dx * aside * size) * TILE]);
      const shown = alpha * Math.min(1, near) * Math.min(1, (count - step) * 3);
      this.above.poly(points).fill({ color, alpha: shown }).stroke({ width: 7, color: DEEP, alpha: shown, join: "round" });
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

  /** The tiles where a component acts: an edge, and hardly any color, so that the machines there stay easy to read. */
  effect(tiles: Position[]) {
    for (const [x, y] of tiles) this.below.roundRect(x * TILE + 10, y * TILE + 10, TILE - 20, TILE - 20, 18);
    this.below.fill({ color: GOOD, alpha: .16 }).stroke({ width: 7, color: GOOD, alpha: .9 });
  }

  /** A place for a new tile. */
  free([x, y]: Position) {
    const cx = (x + .5) * TILE, cy = (y + .5) * TILE;
    this.below.roundRect(x * TILE + 12, y * TILE + 12, TILE - 24, TILE - 24, 16).fill({ color: GLASS, alpha: .08 });
    this.below.moveTo(cx - 16, cy).lineTo(cx + 16, cy).moveTo(cx, cy - 16).lineTo(cx, cy + 16);
    this.below.stroke({ width: 8, color: GLASS, alpha: .7, cap: "round" });
  }
}
