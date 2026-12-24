import { around, type Point, SIDES } from "../ship";
import { isAlive, seatUnder } from "./health";
import type { LiveShip, Member, Task } from "./live";

/** How far someone leans out of the middle of their tile, toward what they do beside it. In tiles. */
const LEAN: Partial<Record<Task, number>> = { works: .3, repairs: .3, "lays the floor": .2, "closes a breach": .15 };
/** How close to someone a point must be to mean them, in tiles. */
const NEAR = .38;

/** Where someone is seen, with decimals: in a seat, against a machine, or on the way to the next tile. `turn`: where they look, in degrees, when it matters. */
export function placeOf(live: LiveShip, member: Member): Point & { turn?: number } {
  const { position: [x, y], path: [next], moved, task, at } = member.state, seat = seatUnder(live, member);
  if (seat) return seat;
  const toward = next ?? at, side = toward ? around([x, y]).findIndex((t) => t.join() === toward.join()) : -1, part = next ? moved : LEAN[task] ?? 0;
  if (!toward || side < 0) return { x: x + .5, y: y + .5 };
  return { x: x + .5 + (toward[0] - x) * part, y: y + .5 + (toward[1] - y) * part, turn: side * 360 / SIDES.length };
}

/** The one of the crew that a point means: the closest. */
export function memberAt(live: LiveShip, { x, y }: Point): Member | undefined {
  const far = (member: Member) => {
    const place = placeOf(live, member);
    return Math.hypot(place.x - x, place.y - y);
  };
  return live.crew.filter((m) => isAlive(m) && far(m) < NEAR).sort((a, b) => far(a) - far(b))[0];
}
