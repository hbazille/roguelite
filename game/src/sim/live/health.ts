import { key, type Position, seatOf } from "../ship";
import type { LiveShip, Member } from "./live";

export const isAlive = ({ state }: Member) => state.health > 0;

export function hurtMember(live: LiveShip, member: Member, points: number) {
  if (!isAlive(member) || points <= 0) return;
  member.state.health = Math.max(0, member.state.health - points);
  if (isAlive(member)) return;
  Object.assign(member.state, { task: "dead", path: [], station: undefined, at: undefined, seated: false });
  live.events.push({ type: "dead", member });
}

/** The seat where someone is, if they are in one. */
export function seatUnder(live: LiveShip, { state }: Member) {
  const machine = state.seated && state.station !== undefined ? live.machines[state.station] : undefined;
  return machine && seatOf(machine.object, machine.placed);
}

/** The tile where someone is: the one of their seat, or the one they stand on. */
export const tileUnderCrew = (live: LiveShip, member: Member): Position => seatUnder(live, member)?.tile ?? member.state.position;

/** Their own tile is on fire. */
export const isInFire = (live: LiveShip, member: Member) => live.tiles.get(key(...tileUnderCrew(live, member)))!.state.fire > 0;

/** Everyone on a tile. */
export function hurtCrew(live: LiveShip, [x, y]: Position, points: number) {
  for (const member of live.crew) {
    const [a, b] = tileUnderCrew(live, member);
    if (a === x && b === y) hurtMember(live, member, points);
  }
}
