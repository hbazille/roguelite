import { Container, Graphics } from "pixi.js";
import { BEAM, type Coming, isBlocked, landingOf, type LiveShip } from "../../sim/live";
import type { Objects } from "../../sim/objects";
import { DIRECTIONS, type Point, type Position, type Shot, type Side, SIDES } from "../../sim/ship";
import { TILE } from "../objects";
import { drawBeam, ENDLESS } from "./beam";
import { ShotView } from "./shotView";

interface Seen extends Coming { tier: number }

/** When a shot appears, in seconds before it lands, and its speed in tiles per second: slow enough to be followed with the eyes. */
const SEEN = 1.3;
export const SPEED = 7.5;

/** Where a shot is, `left` seconds before it lands on a tile, in tiles. */
export function onItsWay([x, y]: Position, toward: Side, left: number): Point {
  const [dx, dy] = DIRECTIONS[SIDES.indexOf(toward)]!;
  return { x: x + .5 - dx * left * SPEED, y: y + .5 - dy * left * SPEED };
}

/** A shot as it is drawn. `end`: where it goes; when this tile is lost, it goes on to what is behind without a jump. */
interface Drawn { view: Graphics | ShotView; end: { x: number; y: number }; left: number }

/** The shots and the beams that arrive on a ship, in their line. */
export class Incoming extends Container {
  private readonly drawn = new Map<Seen, Drawn>();

  /** `shieldAt`: where the shield stops what flies to a tile. */
  constructor(private readonly objects: Objects, private readonly shieldAt: (position: Position, toward: Side) => Point) {
    super();
  }

  /** `seconds`: the time of the ship. */
  update(live: LiveShip, shots: Seen[], seconds: number) {
    const seen = new Set(shots.filter((s) => s.left < (s.shot.beam ? BEAM : SEEN)));
    for (const [coming, { view }] of this.drawn) if (!seen.has(coming)) {
      view.destroy({ children: true });
      this.drawn.delete(coming);
    }
    for (const coming of seen) this.draw(live, coming, seconds);
  }

  private draw(live: LiveShip, coming: Seen, seconds: number) {
    const { shot, tier, aim, left } = coming, places = landingOf(live, shot, aim.position, aim.toward), turn = SIDES.indexOf(aim.toward);
    // A beam goes through the first tile that it hits, to the last one, unless the shield stops it.
    const [dx, dy] = DIRECTIONS[turn]!, place = shot.beam ? places.at(-1) : places[0], shown = this.drawn.get(coming);
    if (!place) return;
    const goal = isBlocked(live, shot) ? this.shieldAt(place, aim.toward) : { x: place[0] + .5, y: place[1] + .5 };
    const drawn = shown ?? { view: this.open(shot, tier), end: goal, left }, { view, end } = drawn;
    this.drawn.set(coming, drawn);
    if (view instanceof Graphics) return drawBeam(view.clear(), { x: goal.x - dx * ENDLESS, y: goal.y - dy * ENDLESS }, goal, tier, 1 - left / BEAM);
    const part = Math.min(1, (drawn.left - left) * 6);
    drawn.end = { x: end.x + (goal.x - end.x) * part, y: end.y + (goal.y - end.y) * part };
    drawn.left = left;
    view.position.set((drawn.end.x - dx * left * SPEED) * TILE, (drawn.end.y - dy * left * SPEED) * TILE);
    view.angle = turn * 90;
    view.alpha = Math.min(1, (SEEN - left) * 5);
    view.fly(seconds);
  }

  private open(shot: Shot, tier: number) {
    return this.addChild(shot.beam ? new Graphics() : new ShotView(this.objects, shot, tier));
  }
}
