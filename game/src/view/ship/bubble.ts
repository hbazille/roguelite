import { Container, Graphics, Sprite, Texture } from "pixi.js";
import { SHIELD_MAX } from "../../sim/ship";
import { TILE } from "../objects";

const COLOR = "#4FC3FF", RIM = "#B8ECFF";
/** Room between the outermost tile and the edge of the bubble, in pixels. */
const MARGIN = TILE * .8;
/** Half of its line when it is the most marked, in pixels. */
const EDGE = 17;

/** Clear in the middle, so that the ship stays readable, and thicker toward the edge. Drawn once. */
let glow: Texture | undefined;
function glowTexture() {
  if (glow) return glow;
  const size = 512, canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const draw = canvas.getContext("2d")!, half = size / 2, fill = draw.createRadialGradient(half, half, 0, half, half, half);
  for (const [at, alpha] of [[0, .12], [.6, .2], [.85, .5], [1, 1]] as const) fill.addColorStop(at, `rgba(79, 195, 255, ${alpha})`);
  draw.fillStyle = fill;
  draw.arc(half, half, half, 0, Math.PI * 2);
  draw.fill();
  return glow = Texture.from(canvas);
}

/** The shield around a ship: an ellipse that holds all its tiles. The more levels, the more marked. */
export class ShieldBubble extends Container {
  private halo = new Sprite({ texture: glowTexture(), anchor: .5 });
  private rim = new Graphics();
  /** The place it takes, its edge included, in pixels. */
  area = { x: 0, y: 0, width: 0, height: 0 };
  private rx = 0;
  private ry = 0;
  private level = 0;

  /** `cells`: every tile the ship takes. */
  constructor(cells: { x: number; y: number }[]) {
    super();
    this.visible = false;
    if (!cells.length) return;
    const xs = cells.map((c) => c.x), ys = cells.map((c) => c.y);
    const left = Math.min(...xs), top = Math.min(...ys), w = (Math.max(...xs) + 1 - left) / 2, h = (Math.max(...ys) + 1 - top) / 2;
    const cx = left + w, cy = top + h;
    // The smallest ellipse of these proportions that holds every corner.
    const k = Math.max(...cells.flatMap(({ x, y }) => [0, 1].flatMap((a) => [0, 1].map((b) => Math.hypot((x + a - cx) / w, (y + b - cy) / h)))));
    this.rx = w * k * TILE + MARGIN;
    this.ry = h * k * TILE + MARGIN;
    this.position.set(cx * TILE, cy * TILE);
    const [aside, above] = [this.rx + EDGE, this.ry + EDGE];
    this.area = { x: cx * TILE - aside, y: cy * TILE - above, width: aside * 2, height: above * 2 };
    this.halo.width = this.rx * 2;
    this.halo.height = this.ry * 2;
    this.addChild(this.halo, this.rim);
  }

  update(level: number, seconds: number) {
    this.visible = level > 0 && this.rx > 0;
    if (!this.visible) return;
    const strength = level / SHIELD_MAX;
    if (level !== this.level) {
      this.level = level;
      this.halo.alpha = .25 + .45 * strength;
      this.rim.clear().ellipse(0, 0, this.rx, this.ry).stroke({ width: 8 + 26 * strength, color: COLOR, alpha: .2 + .35 * strength })
        .ellipse(0, 0, this.rx, this.ry).stroke({ width: 2 + 8 * strength, color: RIM, alpha: .3 + .6 * strength });
    }
    this.alpha = .93 + .07 * Math.sin(seconds * 2.2);
  }
}
