import type { Position } from "../ship";
import type { LiveShip, Member } from "./live";

export const isAlive = ({ state }: Member) => state.health > 0;

export function hurtMember(live: LiveShip, member: Member, points: number) {
  if (!isAlive(member) || points <= 0) return;
  member.state.health = Math.max(0, member.state.health - points);
  if (isAlive(member)) return;
  Object.assign(member.state, { task: "dead", path: [], station: undefined });
  live.events.push({ type: "dead", member });
}

/** Everyone on a tile. */
export function hurtCrew(live: LiveShip, [x, y]: Position, points: number) {
  for (const member of live.crew) if (member.state.position[0] === x && member.state.position[1] === y) hurtMember(live, member, points);
}
