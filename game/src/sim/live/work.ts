import rules from "../../data/crew.json";
import { isReactor } from "../objects";
import { key, type Position, seatOf } from "../ship";
import { repair } from "./damage";
import { hurtMember, isAlive } from "./health";
import type { LiveShip, Machine, Member, Task, Tile } from "./live";
import { atHand, routeTo } from "./walk";

/** A tile, with what stands on it. */
interface Spot { tile: Tile; machine?: Machine }

interface Job {
  task: Task;
  /** `station`: the machine that this person was sent to, by index. */
  isNeeded: (spot: Spot, station?: number) => boolean;
  /** For one step. */
  run: (live: LiveShip, member: Member, spot: Spot, seconds: number) => void;
}

/** Nobody runs nor repairs a reactor. They can still put out its fire. */
const isServed = (machine?: Machine): machine is Machine => !!machine && !isReactor(machine.object);

/** Spends time on something that is done at once, at the end. */
function spend({ state }: Member, seconds: number, needed: number, done: () => void) {
  state.work += seconds;
  if (state.work < needed) return;
  state.work = 0;
  done();
}

/** Everything that someone can do, the most urgent first. To add a work of the crew, add an entry here. */
const JOBS: Job[] = [
  {
    task: "fights a fire", isNeeded: ({ tile }) => tile.state.fire > 0,
    run(live, member, { tile }, seconds) {
      tile.state.fire = Math.max(0, tile.state.fire - seconds / rules.fire.seconds);
      hurtMember(live, member, rules.fire.hurt * seconds);
    },
  },
  {
    task: "closes a breach", isNeeded: ({ tile }) => tile.state.breached,
    run: (_, member, { tile }, seconds) => spend(member, seconds, rules.breachSeconds, () => { tile.state.breached = false; }),
  },
  {
    task: "lays the floor", isNeeded: ({ tile }) => tile.state.structure <= 0,
    run: (live, member, { tile }, seconds) => spend(member, seconds, rules.floorSeconds, () => repair(live, tile.position, 1)),
  },
  {
    task: "repairs",
    isNeeded: ({ machine }) => isServed(machine) && machine.state.structure < machine.spec.structure && machine.tiles.every((t) => t.state.structure > 0),
    run(_live, _member, { machine }, seconds) {
      machine!.state.structure = Math.min(machine!.spec.structure, machine!.state.structure + rules.mendPerSecond * seconds);
    },
  },
  {
    task: "works", isNeeded: ({ machine }, station) => isServed(machine) && machine.index === station,
    run(_live, { state }, { machine }) {
      // One seat for each machine: the others stand beside it.
      state.seated = !machine!.state.manned && !!seatOf(machine!.object, machine!.placed);
      machine!.state.manned = true;
    },
  },
  {
    task: "repairs", isNeeded: ({ tile }) => tile.state.structure < tile.max,
    run(_live, _member, { tile }, seconds) { tile.state.structure = Math.min(tile.max, tile.state.structure + rules.mendPerSecond * seconds); },
  },
];

function spotAt(live: LiveShip, position: Position): Spot | undefined {
  const name = key(...position), tile = live.tiles.get(name);
  return tile && { tile, machine: live.machineOn.get(name) };
}

/** Does the most urgent thing at hand, from where someone stands. Returns what it is. */
export function work(live: LiveShip, member: Member, seconds: number): Task {
  const { state } = member, spots = atHand(live, state.position).flatMap((t) => spotAt(live, t) ?? []);
  for (const job of JOBS) {
    const spot = spots.find((s) => job.isNeeded(s, state.station));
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
  return JOBS.find((job) => job.isNeeded(spot, spot.machine?.index))?.task ?? "walks";
}
