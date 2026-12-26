import { Container, Graphics, Sprite, Texture } from "pixi.js";
import { DIRECTIONS, type Point, type Position, SHIELD_MAX, type Side, SIDES } from "../../sim/ship";
import { TILE } from "../objects";
import { edgeOf, type End, entryOf, envelopeOf, reach } from "./envelope";

const COLOR = "#4FC3FF", RIM = "#B8ECFF";
/** Room between what sticks out the most and the edge of the bubble, in pixels. */
const MARGIN = TILE * .65;
/** Half of its line when it is the most marked, in pixels. */
const EDGE = 17;

/** What ions do to it: arcs run from where they hit it, for some seconds, then smaller ones stay as long as a level is off. */
const SHOCK = 1.1, ARC = "#7FE9FF", CORE = "#FFFFFF";
/** Arcs change this many times in a second. How far they jump from the edge, in pixels. */
const PACE = 14, JUMP = 26;
/** Always the same number between -1 and 1 for the same two: the arcs look random, without any chance. */
const noise = (a: number, b: number) => {
  const wild = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return 2 * (wild - Math.floor(wild)) - 1;
};

/** How the glow gets stronger, from the middle to the edge: clear in the middle, so that the ship stays readable. */
const GLOW = [[0, .12], [.6, .2], [.85, .5], [1, 1]] as const;
/** Pixels of the image of an end: half as high as wide. */
const SIZE = 256;

/** One image for each roundness, drawn once: the end that goes up. */
const glows = new Map<number, Texture>();
function glowOf(roundness: number) {
  const known = glows.get(roundness);
  if (known) return known;
  const canvas = document.createElement("canvas"), half = SIZE / 2;
  canvas.width = SIZE;
  canvas.height = half;
  const draw = canvas.getContext("2d")!, image = draw.createImageData(SIZE, half);
  for (let i = 0; i < SIZE * half; i++) {
    const far = reach((i % SIZE + .5) / half - 1, 1 - (Math.floor(i / SIZE) + .5) / half, roundness);
    image.data.set([79, 195, 255, 255 * glowAt(far)], i * 4);
  }
  draw.putImageData(image, 0, 0);
  const glow = Texture.from(canvas);
  glows.set(roundness, glow);
  return glow;
}

function glowAt(far: number) {
  const next = GLOW.findIndex(([at]) => far < at);
  if (next < 1) return 0;
  const [from, low] = GLOW[next - 1]!, [to, high] = GLOW[next]!;
  return low + (high - low) * (far - from) / (to - from);
}

/** The shield around a ship: the smallest round shape that holds it, with some room. The more levels, the more marked. */
export class ShieldBubble extends Container {
  private halo = new Container();
  private rim = new Graphics();
  private arcs = new Graphics();
  private struck?: { at: number; from: number };
  private edge: Point[] = [];
  /** The place it takes, its edge included, in pixels. */
  area = { x: 0, y: 0, width: 0, height: 0 };
  private level = 0;

  /** `outline`: every point that it must hold, in tiles. */
  constructor(outline: Point[]) {
    super();
    if (!outline.length) return;
    const { x, y, rx, up, down } = envelopeOf(outline), wider = (length: number) => length * TILE + MARGIN;
    const end = ({ height, roundness }: End): End => ({ height: wider(height), roundness });
    const shape = { x: x * TILE, y: y * TILE, rx: wider(rx), up: end(up), down: end(down) };
    this.edge = edgeOf(shape);
    const xs = this.edge.map((p) => p.x), ys = this.edge.map((p) => p.y), left = Math.min(...xs) - EDGE, top = Math.min(...ys) - EDGE;
    this.area = { x: left, y: top, width: Math.max(...xs) + EDGE - left, height: Math.max(...ys) + EDGE - top };
    this.halo.position.set(shape.x, shape.y);
    [shape.up, shape.down].forEach(({ height, roundness }, i) => {
      const glow = this.halo.addChild(new Sprite({ texture: glowOf(roundness), anchor: { x: .5, y: 1 }, width: shape.rx * 2, height }));
      if (i) glow.scale.y *= -1;
    });
    this.addChild(this.halo, this.rim, this.arcs);
  }

  /** Ions hit it at a point, in tiles. */
  shock({ x, y }: Point, seconds: number) {
    const far = this.edge.map((p) => Math.hypot(p.x - x * TILE, p.y - y * TILE));
    if (far.length) this.struck = { at: far.indexOf(Math.min(...far)), from: seconds };
  }

  /** Where a shot that flies `toward` a side of this tile meets it, in tiles. */
  meets([x, y]: Position, toward: Side): Point {
    const middle = { x: x + .5, y: y + .5 }, edge = this.edge.map((p) => ({ x: p.x / TILE, y: p.y / TILE }));
    return entryOf(edge, middle, DIRECTIONS[SIDES.indexOf(toward)]!) ?? middle;
  }

  /** `off`: the levels that ions turned off. */
  update({ level, off }: { level: number; off: number }, seconds: number) {
    const { halo, edge } = this;
    if (!edge.length) return;
    this.drawArcs(off, seconds);
    halo.visible = this.rim.visible = level > 0;
    if (!level) return;
    const strength = level / SHIELD_MAX;
    if (level !== this.level) {
      this.level = level;
      this.rim.clear().poly(edge).stroke({ width: 8 + 26 * strength, color: COLOR, alpha: .2 + .35 * strength })
        .poly(edge).stroke({ width: 2 + 8 * strength, color: RIM, alpha: .3 + .6 * strength });
    }
    const breath = .93 + .07 * Math.sin(seconds * 2.2);
    halo.alpha = (.25 + .45 * strength) * breath;
    this.rim.alpha = breath;
  }

  private drawArcs(off: number, seconds: number) {
    const { arcs, edge, struck } = this, since = struck ? (seconds - struck.from) / SHOCK : 1, step = Math.floor(seconds * PACE);
    arcs.clear();
    // From the point that was hit, all around, on both sides.
    if (struck && since >= 0 && since < 1) {
      const reach = Math.round(edge.length / 2 * Math.min(1, since * 1.6)), tail = Math.round(edge.length * .16);
      for (const side of [-1, 1]) for (const lag of [0, 6]) {
        this.arc(struck.at + side * Math.max(0, reach - tail - lag), side, tail, step + lag, 1 - since ** 3);
      }
    }
    if (off) for (let i = 0; i < 2 + off; i++) this.arc(Math.floor((noise(step >> 1, i) + 1) / 2 * edge.length), 1, 9, step + i, .75);
  }

  /** Lightning that follows the edge, from one of its points. */
  private arc(start: number, side: number, length: number, step: number, alpha: number) {
    const { edge, arcs } = this, points = Array.from({ length }, (_, i) => {
      const { x, y } = edge[((start + side * i) % edge.length + edge.length) % edge.length]!;
      return { x: x + JUMP * noise(step, i), y: y + JUMP * noise(i, step + 7) };
    });
    for (const [width, color] of [[17, ARC], [6, CORE]] as const) arcs.poly(points, false).stroke({ width, color, alpha, join: "round", cap: "round" });
  }
}
