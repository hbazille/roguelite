import combat from "../../data/combat.json";
import rules from "../../data/crew.json";
import { isInfirmary } from "../objects";
import { around, key, type Position, type Ship } from "../ship";
import { repair } from "./damage";
import { isWorking } from "./energy";
import { reaches } from "./hazards";
import { hurtMember, isAlive } from "./health";
import type { LiveShip, Member, Task } from "./live";
import { isStanding } from "./tiles";
import { atHand, isWalkable, walk } from "./walk";

/** Everyone that a player can meet. */
export const NAMES: readonly string[] = rules.names;

const needed = (ship: Ship) => Math.min(rules.most, Math.max(rules.least, Math.round(ship.tiles.length / rules.tilesPerMember)));

/** The people that a new ship needs, by their names. */
export const crewFor = (ship: Ship): string[] => rules.names.slice(0, needed(ship));

/** How many people a ship can take: always a little more than it needs, for those recruited on the way. */
export const roomFor = (ship: Ship) => needed(ship) + rules.spare;

/** Puts the crew on the ship, each one beside a machine, the most useful first. */
export function boardCrew(live: LiveShip, names: readonly string[]): Member[] {
  const order = [...live.machines].filter((m) => combat.startOrder.includes(m.object.component))
    .sort((a, b) => combat.startOrder.indexOf(a.object.component) - combat.startOrder.indexOf(b.object.component));
  const floor = [...live.tiles.values()].map((t) => t.position).filter((t) => isWalkable(live, t)), crew: Member[] = [];
  const aboard = { ...live, crew };
  for (const [index, name] of names.entries()) {
    const position = floor[index % floor.length];
    if (!position) break;
    const member: Member = { index, name, state: { health: rules.health, position, path: [], moved: 0, work: 0, task: "idle" } };
    crew.push(member);
    while (order.length && walk(aboard, member, order.shift()!.tiles[0]!.position)) { /* This one is out of reach: the next one. */ }
    const { state } = member;
    state.position = state.path.at(-1) ?? position;
    state.path = [];
  }
  return crew;
}

/** The life of the crew: it breathes, heals, walks, then does what is the most urgent where it stands. */
export function liveCrew(live: LiveShip, seconds: number) {
  for (const machine of live.machines) machine.state.manned = false;
  for (const member of live.crew) if (isAlive(member)) {
    keepAlive(live, member, seconds);
    if (isAlive(member)) member.state.task = move(live, member, seconds) ?? work(live, member, seconds);
  }
}

function keepAlive(live: LiveShip, member: Member, seconds: number) {
  const { state } = member, isCared = live.machines.some((m) => isInfirmary(m.object) && isWorking(live, m) && reaches(m, state.position));
  if (isCared) state.health = Math.min(rules.health, state.health + rules.heal * seconds);
  if (!isStanding(live, state.position)) {
    // The floor is gone: one jump to what is left, or space.
    const refuge = around(state.position).find((t) => isWalkable(live, t));
    if (!refuge) return hurtMember(live, member, state.health);
    Object.assign(state, { position: refuge, path: [], moved: 0 });
  }
  const { air } = live.tiles.get(key(...state.position))!.state;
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

/** What it does where it stands, the most urgent first. */
function work(live: LiveShip, member: Member, seconds: number): Task {
  const { state } = member, places = atHand(live, state.position), tiles = places.flatMap((t) => live.tiles.get(key(...t)) ?? []);
  const machines = [...new Set(places.flatMap((t) => live.machineOn.get(key(...t)) ?? []))];
  const fire = tiles.find((t) => t.state.fire > 0);
  if (fire) {
    fire.state.fire = Math.max(0, fire.state.fire - seconds / rules.fire.seconds);
    hurtMember(live, member, rules.fire.hurt * seconds);
    return isAlive(member) ? "fights a fire" : "dead";
  }
  const spend = (needed: number, done: () => void) => {
    state.work += seconds;
    if (state.work < needed) return;
    state.work = 0;
    done();
  };
  const breach = tiles.find((t) => t.state.breached);
  if (breach) {
    spend(rules.breachSeconds, () => { breach.state.breached = false; });
    return "closes a breach";
  }
  const hole = tiles.find((t) => t.state.structure <= 0);
  if (hole) {
    spend(rules.floorSeconds, () => repair(live, hole.position, 1));
    return "lays the floor";
  }
  const worn = machines.find((m) => m.state.structure < m.spec.structure && m.tiles.every((t) => t.state.structure > 0));
  if (worn) {
    worn.state.structure = Math.min(worn.spec.structure, worn.state.structure + rules.mendPerSecond * seconds);
    return "repairs";
  }
  const station = machines.find((m) => m.index === state.station);
  if (station) {
    station.state.manned = true;
    return "works";
  }
  const thin = tiles.find((t) => t.state.structure < t.max);
  if (thin) thin.state.structure = Math.min(thin.max, thin.state.structure + rules.mendPerSecond * seconds);
  return thin ? "repairs" : "idle";
}

/** Where someone is seen: on the way from a tile to the next one. */
export function placeOf({ state }: Member): Position {
  const [x, y] = state.position, [next] = state.path;
  return next ? [x + (next[0] - x) * state.moved, y + (next[1] - y) * state.moved] : [x, y];
}
