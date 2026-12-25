import type { Aim, Fighter } from "../../../sim/battle";
import { isStanding, landingOf, sweepOf } from "../../../sim/live";
import { DIRECTIONS, type Point, type Position, type Shot, type Side, SIDES, tileUnder } from "../../../sim/ship";
import { ALERT, GOLD, PAPER } from "../../../view/colors";
import type { Deck } from "../deck";
import { doorIn } from "../pointing";
import type { Aiming } from "./aiming";

/** Arrow heads on the way of a rocket: those of the side pointed at, which move, and of a target already chosen. */
const CHOSEN = 5, AIMED = 2;
/** How far the four ways go around the ship, in tiles. */
const FAR = 40;
/** Tiles that the arrow heads go through in one second. */
const PACE = 1.1;

const spot = ([x, y]: Position): Point => ({ x, y });

/** The way of a rocket: from space to the first tile met. */
function drawWay({ live, marks }: Deck, shot: Shot, { position, toward }: Aim, count: number, color: string, alpha: number, now = 0) {
  const [first] = landingOf(live, shot, position, toward);
  if (first) marks.way({ x: first[0] + .5, y: first[1] + .5 }, DIRECTIONS[SIDES.indexOf(toward)]!, { count, color, alpha, moved: now * PACE });
}

/** What the weapons of a ship will hit. `ways`: also from which side the rockets come. */
export function drawAims(on: Deck, { live, aims }: Fighter, ways: boolean) {
  for (const [index, at] of aims) {
    if (!("position" in at)) continue;
    const { shot } = live.machines[index]!.spec;
    if (!shot) continue;
    on.marks.outline(landingOf(on.live, shot, at.position, at.toward).map(spot), ALERT, 8);
    if (ways && shot.fromEdge) drawWay(on, shot, at, AIMED, ALERT, .7);
  }
}

/** What the weapon in hand would hit, then the four ways to the chosen tile. `at`: where the player points. `now`: the time of the player. */
export function drawAiming(on: Deck, aiming: Aiming, at: Point | undefined, now: number) {
  const { weapon, tile } = aiming, shot = weapon?.spec.shot;
  if (weapon && shot && tile) return drawWays(on, shot, tile, at ? aiming.lean(at) : aiming.toward, now);
  if (!weapon || !at) return;
  const under = tileUnder(at);
  if (!shot) return drawIntrusion(on, at);
  if (!shot.fromEdge) return on.marks.target(landingOf(on.live, shot, under, sweepOf(on.live, shot, under)));
  on.marks.target(isStanding(on.live, under) ? [under] : []);
}

/** The ship gets dark, so that only the choice is left: four ways to the tile, and the one pointed at in red. */
function drawWays(on: Deck, shot: Shot, tile: Position, chosen: Side | undefined, now: number) {
  const { marks, live } = on;
  marks.shade();
  for (const side of SIDES) {
    const [first] = landingOf(live, shot, tile, side), [dx, dy] = DIRECTIONS[SIDES.indexOf(side)]!, isChosen = side === chosen;
    if (first) marks.lane(first, [first[0] - dx * FAR, first[1] - dy * FAR], isChosen ? ALERT : PAPER, isChosen ? .55 : .2);
  }
  marks.outline([spot(tile)], GOLD, 12);
  if (!chosen) return;
  marks.target(landingOf(live, shot, tile, chosen));
  drawWay(on, shot, { position: tile, toward: chosen }, CHOSEN, PAPER, 1, now);
}

/** The door or the machine that a hacking station would enter. */
function drawIntrusion(on: Deck, at: Point) {
  const door = doorIn(on.live, at);
  if (door) on.marks.edge(door.upgrade, ALERT, 6);
  else if (on.machineAt(tileUnder(at))) on.marks.outline(on.spotsAt(tileUnder(at)), ALERT, 6);
}
