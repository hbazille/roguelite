import { Container, Graphics, Sprite } from "pixi.js";
import { BEAM, landingOf, type LiveShip } from "../../sim/live";
import { idOf, objectOf, type Objects } from "../../sim/objects";
import { DIRECTIONS, type Position, type Shot, type Side, SIDES } from "../../sim/ship";
import { texture, TILE } from "../objects";
import { drawBeam, ENDLESS } from "./beam";

interface Coming {
  shot: Shot;
  tier: number;
  aim: { position: Position; toward: Side };
  /** Seconds before it lands. */
  left: number;
}

/** When a shot appears, in seconds before it lands, and its speed in tiles per second: slow enough to be followed with the eyes. */
const SEEN = 1.9;
export const SPEED = 5;

/** The shots and the beams that arrive on a ship, in their line. */
export class Incoming extends Container {
  /** Where each shot ends as it is drawn. When what it flies to is gone, it goes on to what is behind without a jump. */
  private readonly ends = new WeakMap<Coming, { x: number; y: number; left: number }>();

  constructor(private readonly objects: Objects) {
    super();
  }

  update(live: LiveShip, shots: Coming[]) {
    this.removeChildren().forEach((c) => c.destroy());
    shots.filter((s) => s.left < (s.shot.beam ? BEAM : SEEN)).forEach((coming) => {
      const { shot, tier, aim, left } = coming;
      const places = landingOf(live, shot, aim.position, aim.toward), [place] = places, turn = SIDES.indexOf(aim.toward), [dx, dy] = DIRECTIONS[turn]!;
      if (!place) return;
      if (shot.beam) {
        // From the edge of the view, through the first tile that it hits to the last one.
        const beam = this.addChild(new Graphics()), [x, y] = places.at(-1)!, end = { x: x + .5, y: y + .5 };
        return drawBeam(beam, { x: end.x - dx * ENDLESS, y: end.y - dy * ENDLESS }, end, tier, 1 - left / BEAM);
      }
      const distance = left * SPEED, alpha = Math.min(1, (SEEN - left) * 4);
      const end = this.ends.get(coming) ?? { x: place[0], y: place[1], left }, part = Math.min(1, (end.left - left) * 6);
      this.ends.set(coming, { x: end.x + (place[0] - end.x) * part, y: end.y + (place[1] - end.y) * part, left });
      const x = (end.x + .5 - dx * distance) * TILE, y = (end.y + .5 - dy * distance) * TILE;
      this.addChild(new Sprite({ texture: texture(objectOf(this.objects, idOf(`shot_${shot.look}`, tier)).image), anchor: .5, x, y, alpha, angle: turn * 90 }));
    });
  }
}
