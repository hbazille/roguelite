import rules from "../../data/run.json";
import { type Battle, gainsOf, startBattle } from "../battle";
import { generateShip } from "../generator";
import { type Cargo, cargoOf, crewFor, fill, isAlive, launch, wreckOf } from "../live";
import { type Objects, objectOf } from "../objects";
import { type Ship, specOf } from "../ship";
import { slotsOn } from "./hold";
import { whyGrounded } from "./jump";
import type { Run } from "./run";
import { openShop } from "./shop";

/** The enemies of a run, in order. The last one comes again and again. */
export const FOES: readonly { size: string; tier: number }[] = rules.foes;

/** The enemy of a stop, from 0. */
const foeOf = (met: number) => FOES[Math.min(met, FOES.length - 1)]!;

/** What a player who leaves the choice to chance starts with. */
export const RANDOM_SHIP: { size: string; tier: number } = rules.randomShip;

/** Ships to try before giving up. About one in five is refused. */
const TRIES = 50;

/** A ship made by chance to start a run: it can jump, and it has a storage, without which nothing can be taken. */
export function randomShip(objects: Objects, seed: number): Ship {
  for (let i = 0; i < TRIES; i++) {
    const { ship } = generateShip({ seed: seed + i, ...RANDOM_SHIP }, objects);
    if (!whyGrounded(ship, objects) && slotsOn(ship, objects)) return ship;
  }
  throw new Error(`No random ship from ${seed}`);
}

/** A new run, with money, scrap, and the ammunition that its machines use. `met`: to start further. */
export function startRun(ship: Ship, objects: Objects, seed: number, met = 0): Run {
  const used = new Set<string>(ship.components.flatMap((c) => specOf(objectOf(objects, c.id)).ammo ?? [])), slots = slotsOn(ship, objects);
  const items = [...Object.entries(rules.start), ...Object.entries(rules.startAmmo).filter(([id]) => used.has(id))];
  const hold = items.reduce<Cargo>((now, [id, count]) => fill(now, id, count, slots), {});
  return { objects, seed, ship, hold, crew: crewFor(ship), dead: [], met, wins: 0 };
}

/** The ship of the player in front of the next enemy. */
export function nextBattle({ objects, seed, ship, hold, crew, met }: Run): Battle {
  const foe = generateShip({ seed: seed + met, ...foeOf(met) }, objects).ship;
  return startBattle(launch(ship, objects, hold, seed + met, crew), launch(foe, objects, rules.foe, seed + met + 1, crewFor(foe)));
}

/** What is left once a battle is over: the crew closes breaches and repairs machines, but a lost tile stays lost. Then the shop opens. */
export function afterBattle(run: Run, battle: Battle): Run {
  const { live } = battle.fighters[0], { spoils, ransom } = gainsOf(battle, 0), ship = wreckOf(live), slots = slotsOn(ship, run.objects);
  const names = (alive: boolean) => live.crew.filter((m) => isAlive(m) === alive).map((m) => m.name);
  const rich = fill(cargoOf(live), "money", (spoils ?? ransom)?.money ?? 0, slots);
  const next: Run = {
    ...run, ship, hold: ransom ? fill(rich, "scrap", ransom.scrap, slots) : rich, crew: names(true), dead: [...run.dead, ...names(false)],
    met: run.met + 1, wins: run.wins + (spoils ? 1 : 0), spoils,
  };
  return { ...next, shop: openShop(next, foeOf(next.met).tier) };
}
