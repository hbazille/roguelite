import { Container, Sprite } from "pixi.js";
import { landingOf, type LiveShip } from "../../sim/live";
import { idOf, objectOf, type Objects } from "../../sim/objects";
import { DIRECTIONS, type Position, type Shot, type Side, SIDES } from "../../sim/ship";
import { texture, TILE } from "../objects";

interface Coming {
  shot: Shot;
  tier: number;
  aim: { position: Position; toward: Side };
  /** Seconds before it lands. */
  left: number;
}

/** When a shot appears, in seconds before it lands, and its speed in tiles per second. */
const SEEN = .9, SPEED = 10.7;

/** The shots that arrive on a ship, in the line they fly. Several at once follow each other. */
export class Incoming extends Container {
  constructor(private readonly objects: Objects) {
    super();
  }

  update(live: LiveShip, shots: Coming[]) {
    this.removeChildren().forEach((c) => c.destroy());
    shots.filter((s) => s.left < SEEN).forEach(({ shot, tier, aim, left }, i, all) => {
      const [place] = landingOf(live, shot, aim.position, aim.toward), turn = SIDES.indexOf(aim.toward), [dx, dy] = DIRECTIONS[turn]!;
      if (!place) return;
      const before = all.slice(0, i).filter((s) => s.aim === aim && s.left === left).length, distance = left * SPEED + before * 1.3;
      const x = (place[0] + .5 - dx * distance) * TILE, y = (place[1] + .5 - dy * distance) * TILE;
      this.addChild(new Sprite({ texture: texture(objectOf(this.objects, idOf(`shot_${shot.look}`, tier)).image), anchor: .5, x, y, angle: turn * 90 }));
    });
  }
}
