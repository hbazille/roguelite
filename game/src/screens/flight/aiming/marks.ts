import type { Aim, Fighter } from "../../../sim/battle";
import { isStanding, landingOf, sweepOf } from "../../../sim/live";
import { DIRECTIONS, type Point, type Position, type Shot, type Side, SIDES, tileUnder } from "../../../sim/ship";
import { ALERT, GOLD, PAPER } from "../../../view/colors";
import type { Deck } from "../deck";
import { doorIn } from "../pointing";
import type { Aiming } from "./aiming";

/** Tiles between the start of the arrow of a rocket and the ship. */
const RUN = 4;

const spot = ([x, y]: Position): Point => ({ x, y });

/** The way of a rocket: from space to the first tile met. */
function drawWay({ live, marks }: Deck, shot: Shot, { position, toward }: Aim, color: string, alpha = 1) {
  const [first] = landingOf(live, shot, position, toward), [dx, dy] = DIRECTIONS[SIDES.indexOf(toward)]!;
  if (!first) return;
  const at = (steps: number): Point => ({ x: first[0] + .5 + dx * steps, y: first[1] + .5 + dy * steps });
  marks.arrow(at(-RUN), at(-.65), color, alpha);
}

/** What the weapons of a ship will hit. `ways`: also from which side the rockets come. */
export function drawAims(on: Deck, { live, aims }: Fighter, ways: boolean) {
  for (const [index, at] of aims) {
    if (!("position" in at)) continue;
    const { shot } = live.machines[index]!.spec;
    if (!shot) continue;
    on.marks.outline(landingOf(on.live, shot, at.position, at.toward).map(spot), ALERT, 8);
    if (ways && shot.fromEdge) drawWay(on, shot, at, ALERT, .45);
  }
}

/** What the weapon in hand would hit from there, and the four ways to reach the chosen tile. */
export function drawAiming(on: Deck, aiming: Aiming, at: Point) {
  const { weapon, tile } = aiming, under = tileUnder(at);
  if (!weapon) return;
  const { shot } = weapon.spec;
  if (!shot) return drawIntrusion(on, at);
  if (!shot.fromEdge) return on.marks.target(landingOf(on.live, shot, under, sweepOf(on.live, shot, under)));
  if (!tile) return on.marks.target(isStanding(on.live, under) ? [under] : []);
  const chosen = aiming.lean(at), way = (toward: Side): Aim => ({ position: tile, toward });
  on.marks.target(landingOf(on.live, shot, tile, chosen));
  on.marks.outline([spot(tile)], GOLD, 12);
  for (const side of SIDES) if (side !== chosen) drawWay(on, shot, way(side), PAPER, .4);
  drawWay(on, shot, way(chosen), ALERT);
}

/** The door or the machine that a hacking station would enter. */
function drawIntrusion(on: Deck, at: Point) {
  const door = doorIn(on.live, at);
  if (door) on.marks.edge(door.upgrade, ALERT, 6);
  else if (on.machineAt(tileUnder(at))) on.marks.outline(on.spotsAt(tileUnder(at)), ALERT, 6);
}
