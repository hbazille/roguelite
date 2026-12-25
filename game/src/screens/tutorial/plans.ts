import tutorial from "../../data/tutorial.json";
import { type Aim, type Battle, giveIn, needsAim, startBattle } from "../../sim/battle";
import { type Cargo, crewFor, give, hit, launch, type LiveShip, takeEvents } from "../../sim/live";
import type { Objects } from "../../sim/objects";
import { type Offer, type Run, startRun } from "../../sim/run";
import { type Edge, key, type PlacedComponent, type Position, type Ship, type Upgrade } from "../../sim/ship";

// The ships of the lessons, from data/tutorial.json: two plans that never change, and what each lesson adds to them.

export type LessonId = keyof typeof tutorial.lessons;

/** What a lesson adds to a ship. */
interface Plan {
  components: PlacedComponent[];
  upgrades?: Upgrade[];
  /** Tiles that the player has to lay. */
  missing?: Position[];
  /** Components that are off at the start. */
  off?: string[];
  hold?: Cargo;
  /** How many people are aboard, when it is fewer than usual. Nobody on an enemy, but its survivor. */
  crew?: number;
  /** The last one aboard an enemy: where they stand, and the health they have left. */
  survivor?: { position: Position; health: number };
  /** Where all its weapons shoot, by themselves. */
  aim?: Aim;
  /** They only start when a step asks for it, by startShooting(). */
  waits?: boolean;
  /** Structure that its reactor has already lost, so that the lesson stays short. */
  worn?: number;
}

interface Lesson {
  own: Plan;
  foe?: Plan;
  /** What the steps talk about, by name. */
  places?: Record<string, Position[]>;
  door?: Edge;
  /** Its door in the hull. */
  airlock?: Edge;
  shop?: Offer[];
  /** What waits beside the ship. */
  reserve?: Cargo;
}

const { own: OWN, foe: FOE, lessons: LESSONS } = tutorial as unknown as { own: Ship; foe: Ship; lessons: Record<LessonId, Lesson> };
/** Chance is the same each time: a lesson always goes the same way. */
const SEED = 1;

export const LESSON_IDS = Object.keys(LESSONS) as LessonId[];

const complete = (base: Ship, { components, upgrades = [], missing = [] }: Plan): Ship => ({
  ...base, components: [...base.components, ...components], upgrades: [...base.upgrades, ...upgrades],
  tiles: base.tiles.filter((t) => !missing.some((m) => key(...m) === key(...t.position))),
});

export const shipOf = (id: LessonId): Ship => complete(OWN, LESSONS[id].own);
export const foeOf = (id: LessonId): Ship | undefined => LESSONS[id].foe && complete(FOE, LESSONS[id].foe);

/** The tiles that a lesson calls by this name. */
export function placesOf(id: LessonId, name: string): Position[] {
  const places = LESSONS[id].places?.[name];
  if (!places) throw new Error(`No place ${name} in the lesson ${id}`);
  return places;
}

/** The side where a lesson has its door. */
export function doorOf(id: LessonId, which: "door" | "airlock" = "door"): Edge {
  const door = LESSONS[id][which];
  if (!door) throw new Error(`No ${which} in the lesson ${id}`);
  return door;
}

function start(ship: Ship, { off = [], hold = {} }: Plan, objects: Objects, crew: string[]): LiveShip {
  const live = launch(ship, objects, hold, SEED, crew);
  for (const { index, object } of live.machines) if (off.includes(object.component)) give(live, { do: "switch", machine: index, on: false });
  return live;
}

/** The ship of a lesson, alive, with its enemy when it has one, which only does what the lesson asks. */
export function launchLesson(id: LessonId, objects: Objects): { live: LiveShip; battle?: Battle } {
  const { own, foe } = LESSONS[id], ship = shipOf(id), other = foeOf(id), live = start(ship, own, objects, crewFor(ship).slice(0, own.crew));
  if (!foe || !other) return { live };
  const { survivor } = foe, enemy = start(other, foe, objects, crewFor(other).slice(0, survivor ? 1 : 0));
  if (survivor) Object.assign(enemy.crew[0]!.state, survivor);
  const battle = startBattle(live, enemy, [false, false]), { aim, waits, worn } = foe;
  const reactor = enemy.machines.find((m) => m.spec.gives);
  if (worn && reactor) hit(enemy, { look: "laser", damage: worn, ignoresShield: true }, reactor.tiles[0]!.position);
  // The lesson starts after it: nobody has to see it.
  takeEvents(enemy);
  if (aim) for (const machine of enemy.machines.filter(needsAim)) giveIn(battle, 1, { do: "aim", machine: machine.index, at: aim });
  if (!waits) startShooting(battle);
  return { live, battle };
}

/** The enemy shoots with every weapon that has a target, each time it is ready. */
export function startShooting(battle: Battle) {
  for (const machine of battle.fighters[1].aims.keys()) giveIn(battle, 1, { do: "auto", machine, on: true });
}

/** A stop of a run, with its own shop. */
export function stopOf(id: LessonId, objects: Objects): Run {
  const { own: { hold = {} }, shop, reserve = {} } = LESSONS[id];
  return { ...startRun(shipOf(id), objects, SEED), hold, shop, reserve };
}
