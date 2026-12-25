import { Container, Graphics, Sprite, Texture } from "pixi.js";
import { DIRECTIONS, type Point, type Position, SHIELD_MAX, type Side, SIDES } from "../../sim/ship";
import { TILE } from "../objects";
import { edgeOf, type End, entryOf, envelopeOf, reach } from "./envelope";

const COLOR = "#4FC3FF", RIM = "#B8ECFF";
/** Room between what sticks out the most and the edge of the bubble, in pixels. */
const MARGIN = TILE * .65;
/** Half of its line when it is the most marked, in pixels. */
const EDGE = 17;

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
  private edge: Point[] = [];
  /** The place it takes, its edge included, in pixels. */
  area = { x: 0, y: 0, width: 0, height: 0 };
  private level = 0;

  /** `outline`: every point that it must hold, in tiles. */
  constructor(outline: Point[]) {
    super();
    this.visible = false;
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
    this.addChild(this.halo, this.rim);
  }

  /** Where a shot that flies `toward` a side of this tile meets it, in tiles. */
  meets([x, y]: Position, toward: Side): Point {
    const middle = { x: x + .5, y: y + .5 }, edge = this.edge.map((p) => ({ x: p.x / TILE, y: p.y / TILE }));
    return entryOf(edge, middle, DIRECTIONS[SIDES.indexOf(toward)]!) ?? middle;
  }

  update(level: number, seconds: number) {
    const { halo, edge } = this;
    this.visible = level > 0 && !!edge.length;
    if (!this.visible) return;
    const strength = level / SHIELD_MAX;
    if (level !== this.level) {
      this.level = level;
      halo.alpha = .25 + .45 * strength;
      this.rim.clear().poly(edge).stroke({ width: 8 + 26 * strength, color: COLOR, alpha: .2 + .35 * strength })
        .poly(edge).stroke({ width: 2 + 8 * strength, color: RIM, alpha: .3 + .6 * strength });
    }
    this.alpha = .93 + .07 * Math.sin(seconds * 2.2);
  }
}
