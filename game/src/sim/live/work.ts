import rules from "../../data/crew.json";
import { isReactor } from "../objects";
import { around, key, type Position, seatOf } from "../ship";
import { repair } from "./damage";
import { isDamaged } from "./energy";
import { hurtMember, isAlive, isInFire, tileUnderCrew } from "./health";
import type { LiveShip, Machine, Member, Task, Tile } from "./live";
import { isStanding, machineAt } from "./tiles";
import { atHand, routeTo } from "./walk";

/** A tile, with what stands on it. */
interface Spot { tile: Tile; machine?: Machine }

interface Job {
  task: Task;
  /** `station`: the machine that this person was sent to, by index. */
  isNeeded: (spot: Spot, station?: number) => boolean;
  /** Someone beside a machine does it under the whole machine, not only on the tiles at hand. */
  isUnder?: boolean;
  /** For one step. */
  run: (live: LiveShip, member: Member, spot: Spot, seconds: number) => void;
}

/** Spends time on something that is done at once, at the end. */
function spend({ state }: Member, seconds: number, needed: number, done: () => void) {
  state.work += seconds;
  if (state.work < needed) return;
  state.work = 0;
  done();
}

function mendFloor(_live: LiveShip, _member: Member, { tile }: Spot, seconds: number) {
  tile.state.structure = Math.min(tile.max, tile.state.structure + rules.mendPerSecond * seconds);
}

/** Everything that someone can do, the most urgent first. To add a work of the crew, add an entry here. */
const JOBS: Job[] = [
  {
    // A whole machine at once, in the time of one tile.
    task: "fights a fire", isUnder: true, isNeeded: ({ tile }) => tile.state.fire > 0,
    run(live, member, { tile, machine }, seconds) {
      for (const { state } of machine?.tiles ?? [tile]) state.fire = Math.max(0, state.fire - seconds / rules.fire.seconds);
      // In the flames, they are already hurt.
      if (!isInFire(live, member)) hurtMember(live, member, rules.fire.hurt * seconds);
    },
  },
  {
    task: "closes a breach", isNeeded: ({ tile }) => tile.state.breached,
    run: (_, member, { tile }, seconds) => spend(member, seconds, rules.breachSeconds, () => { tile.state.breached = false; }),
  },
  {
    task: "lays the floor", isUnder: true, isNeeded: ({ tile }) => tile.state.structure <= 0,
    run: (live, member, { tile }, seconds) => spend(member, seconds, rules.floorSeconds, () => repair(live, tile.position, 1)),
  },
  {
    // The floor first, then the machine on it.
    task: "repairs", isUnder: true, isNeeded: ({ tile, machine }) => !!machine && isDamaged(machine) && tile.state.structure < tile.max,
    run: mendFloor,
  },
  {
    task: "repairs",
    // Not without its floor.
    isNeeded: ({ machine }) => !!machine && isDamaged(machine) && machine.tiles.every((t) => t.state.structure > 0),
    run(_live, _member, { machine }, seconds) {
      machine!.state.structure = Math.min(machine!.spec.structure, machine!.state.structure + rules.mendPerSecond * seconds);
    },
  },
  {
    // Nobody runs nor repairs a reactor. They can still put out its fire.
    task: "works", isNeeded: ({ machine }, station) => !!machine && !isReactor(machine.object) && machine.index === station,
    run(_live, { state }, { machine }) {
      // One seat for each machine: the others stand beside it.
      state.seated = !machine!.state.manned && !!seatOf(machine!.object, machine!.placed);
      machine!.state.manned = true;
    },
  },
  {
    task: "repairs", isNeeded: ({ tile }) => tile.state.structure < tile.max,
    run: mendFloor,
  },
];

function spotAt(live: LiveShip, position: Position): Spot | undefined {
  const tile = live.tiles.get(key(...position));
  return tile && { tile, machine: machineAt(live, position) };
}

/** All the floor of the machines on these tiles, but the holes that nothing beside can hold yet. */
const floorUnder = (live: LiveShip, spots: Spot[]): Spot[] => [...new Set(spots.flatMap((s) => s.machine ?? []))].flatMap((machine) =>
  machine.tiles.filter((tile) => [tile.position, ...around(tile.position)].some((t) => isStanding(live, t))).map((tile) => ({ tile, machine })));

/** Someone at their machine only takes care of it: nothing else interrupts them but an order. Nobody has a post at a reactor. */
function mineOnly(live: LiveShip, { state }: Member, near: Spot[]): Spot[] {
  const machine = state.station === undefined ? undefined : live.machines[state.station];
  const own = machine && !isReactor(machine.object) ? near.filter((s) => s.machine === machine) : [];
  return own.length ? own : near;
}

/** Does the most urgent thing at hand, from where someone stands. Returns what it is. */
export function work(live: LiveShip, member: Member, seconds: number): Task {
  const { state } = member, reached = atHand(live, state.position).flatMap((t) => spotAt(live, t) ?? []);
  // The flames under their feet come before everything, even at their machine.
  const under = spotAt(live, tileUnderCrew(live, member)), mine = mineOnly(live, member, reached);
  const near = under?.tile.state.fire ? [under, ...mine] : mine, wide = [...near, ...floorUnder(live, near)];
  for (const job of JOBS) {
    const spot = (job.isUnder ? wide : near).find((s) => job.isNeeded(s, state.station));
    if (!spot) continue;
    state.at = spot.tile.position;
    job.run(live, member, spot, seconds);
    return isAlive(member) ? job.task : "dead";
  }
  return "idle";
}

/** What someone would do once sent to a tile, or nothing when they cannot get there. */
export function jobAt(live: LiveShip, member: Member, to: Position): Task | undefined {
  const spot = spotAt(live, to);
  if (!spot || typeof routeTo(live, member, to) === "string") return undefined;
  const wide = [spot, ...floorUnder(live, [spot])];
  return JOBS.find((job) => (job.isUnder ? wide : [spot]).some((s) => job.isNeeded(s, spot.machine?.index)))?.task ?? "walks";
}
