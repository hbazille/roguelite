import combat from "../../data/combat.json";
import rules from "../../data/crew.json";
import { isInfirmary, objectOf } from "../objects";
import { around, key, type PlacedComponent, type Position, type Ship } from "../ship";
import { isWorking } from "./energy";
import { reaches } from "./hazards";
import { hurtMember, isAlive, isInFire, tileUnderCrew } from "./health";
import type { LiveShip, Machine, Member, Task } from "./live";
import { isStanding } from "./tiles";
import { isWalkable, walk } from "./walk";
import { work } from "./work";

/** Everyone that a player can meet. */
export const NAMES: readonly string[] = rules.names;

const needed = (ship: Ship) => Math.min(rules.most, Math.max(rules.least, Math.round(ship.tiles.length / rules.tilesPerMember)));

/** The people that a new ship needs, by their names. */
export const crewFor = (ship: Ship): string[] => rules.names.slice(0, needed(ship));

/** How many people a ship can take: always a little more than it needs, for those recruited on the way. */
export const roomFor = (ship: Ship) => needed(ship) + rules.spare;

/** Where someone was at the end of a battle, and the machine that they worked on. */
export interface Post { readonly position: Position; readonly station?: PlacedComponent }

/** The posts of those who are alive, by name. Someone on their way is already where they go. */
export const postsOf = (live: LiveShip): Record<string, Post> => Object.fromEntries(live.crew.filter(isAlive).map(({ name, state }) =>
  [name, { position: state.path.at(-1) ?? state.position, station: state.station === undefined ? undefined : live.machines[state.station]!.placed }]));

/** Puts the crew on the ship: each one back to their post, the others beside a machine, the most useful first. */
export function boardCrew(live: LiveShip, names: readonly string[], posts: Readonly<Record<string, Post>> = {}): Member[] {
  const floor = [...live.tiles.values()].map((t) => t.position).filter((t) => isWalkable(live, t)), crew: Member[] = [];
  if (!floor.length) return crew;
  const aboard = { ...live, crew }, all = names.map((name, index): Member =>
    ({ index, name, state: { health: rules.health, position: floor[index % floor.length]!, path: [], moved: 0, work: 0, task: "idle", seated: false } }));
  // The posts first: nobody else must take them.
  for (const member of all) if (posts[member.name] && takePost(aboard, member, posts[member.name]!)) crew.push(member);
  const manned = new Set(crew.map((m) => m.state.station)), rankOf = (m: Machine) => combat.startOrder.indexOf(m.object.component);
  const order = live.machines.filter((m) => rankOf(m) >= 0 && !manned.has(m.index)).sort((a, b) => rankOf(a) - rankOf(b));
  for (const member of all) if (!crew.includes(member)) {
    crew.push(member);
    while (order.length && !sendAtOnce(aboard, member, order.shift()!)) { /* This one is out of reach: the next one. */ }
  }
  return crew.sort((a, b) => a.index - b.index);
}

/** Someone goes back where they were, and to their machine, even when the player moved or replaced it. False when nothing is left of their post. */
function takePost(live: LiveShip, member: Member, { position, station }: Post): boolean {
  const isFree = isWalkable(live, position) && !live.crew.some((m) => m.state.position.join() === position.join());
  if (isFree) member.state.position = position;
  if (!station) return isFree;
  const isTaken = (machine: Machine) => live.crew.some((m) => m.state.station === machine.index);
  const kind = objectOf(live.objects, station.id).component, alike = live.machines.filter((m) => m.object.component === kind && !isTaken(m));
  const machine = alike.find((m) => m.placed.position.join() === station.position.join()) ?? alike[0];
  return !!machine && sendAtOnce(live, member, machine) || isFree;
}

/** Beside a machine, without the walk. False when it is out of reach. */
function sendAtOnce(live: LiveShip, member: Member, machine: Machine): boolean {
  if (walk(live, member, machine.tiles[0]!.position)) return false;
  const { state } = member;
  state.position = state.path.at(-1) ?? state.position;
  state.path = [];
  return true;
}

/** The life of the crew: it breathes, heals, walks, then does what is the most urgent where it stands. */
export function liveCrew(live: LiveShip, seconds: number) {
  for (const machine of live.machines) machine.state.manned = false;
  for (const member of live.crew) if (isAlive(member)) {
    keepAlive(live, member, seconds);
    if (!isAlive(member)) continue;
    Object.assign(member.state, { at: undefined, seated: false });
    member.state.task = move(live, member, seconds) ?? work(live, member, seconds);
  }
}

/** An infirmary gives them health back now. */
export const isHealed = (live: LiveShip, member: Member) => isAlive(member) && member.state.health < rules.health
  && live.machines.some((m) => isInfirmary(m.object) && isWorking(live, m) && reaches(m, tileUnderCrew(live, member)));

function keepAlive(live: LiveShip, member: Member, seconds: number) {
  const { state } = member;
  if (isHealed(live, member)) state.health = Math.min(rules.health, state.health + rules.heal * seconds);
  if (!isStanding(live, state.position)) {
    // The floor is gone: one jump to what is left, or space.
    const refuge = around(state.position).find((t) => isWalkable(live, t));
    if (!refuge) return hurtMember(live, member, state.health);
    Object.assign(state, { position: refuge, path: [], moved: 0 });
  }
  const { air } = live.tiles.get(key(...tileUnderCrew(live, member)))!.state;
  if (isInFire(live, member)) hurtMember(live, member, rules.fire.hurt * seconds);
  if (air < rules.air.least) hurtMember(live, member, rules.air.hurt * seconds);
}

function move(live: LiveShip, { state }: Member, seconds: number): Task | undefined {
  const [next] = state.path;
  if (!next) return undefined;
  if (!isWalkable(live, next)) {
    state.path = [];
    state.moved = 0;
    return undefined;
  }
  state.moved += rules.tilesPerSecond * seconds;
  if (state.moved >= 1) {
    state.position = next;
    state.path.shift();
    state.moved = 0;
  }
  return "walks";
}
