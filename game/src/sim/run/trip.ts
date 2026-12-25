import rules from "../../data/run.json";
import { type Battle, gainsOf, isBeaten, startBattle } from "../battle";
import { generateShip, type Recipe } from "../generator";
import { type Cargo, cargoOf, crewFor, fill, isAlive, launch, wreckOf } from "../live";
import { type Objects, objectOf } from "../objects";
import { type Ship, specOf } from "../ship";
import { NORMAL } from "./difficulty";
import { setAside, slotsOn } from "./hold";
import type { Run } from "./run";
import { openShop } from "./shop";

/** The enemies of a run, in order: only their size and tier change, they follow the rules of the player. The last one comes again and again. */
export const FOES: readonly { size: string; tier: number }[] = rules.foes;

/** Size and tier of a generated first ship, when nothing else is chosen. */
export const FIRST_SHIP: { size: string; tier: number } = rules.firstShip;

/** The enemy of a stop, from 0: the one chosen for the whole run, or the one of its place in the list. */
const foeOf = ({ foe, met }: Pick<Run, "foe" | "met">) => foe ?? FOES[Math.min(met, FOES.length - 1)]!;

export interface Start {
  /** To start further in the list of enemies. */
  met?: number;
  /** Every enemy is made with these criteria, instead of those of the list. */
  foe?: Recipe;
  /** Money and scrap, when they are not those of the normal difficulty. */
  goods?: Cargo;
}

/** A new run, with money, scrap, and the ammunition that its machines use. */
export function startRun(ship: Ship, objects: Objects, seed: number, { met = 0, foe, goods = NORMAL.goods }: Start = {}): Run {
  const used = new Set<string>(ship.components.flatMap((c) => specOf(objectOf(objects, c.id)).ammo ?? [])), slots = slotsOn(ship, objects);
  const items = [...Object.entries(goods), ...Object.entries(rules.startAmmo).filter(([id]) => used.has(id))];
  const hold = items.reduce<Cargo>((now, [id, count]) => fill(now, id, count, slots), {});
  return { objects, seed, ship, hold, reserve: {}, crew: crewFor(ship), dead: [], met, wins: 0, foe };
}

/** The ship of the player in front of the next enemy. */
export function nextBattle(run: Run): Battle {
  const { objects, seed, ship, hold, crew, met } = run;
  // A chosen seed gives the first enemy, the next ones follow from it.
  const prize = run.foe ? undefined : rules.prizeOdds, foe = generateShip({ prize, ...foeOf(run), seed: (run.foe?.seed ?? seed) + met }, objects).ship;
  return startBattle(launch(ship, objects, hold, seed + met, crew), launch(foe, objects, rules.foe, seed + met + 1, crewFor(foe)));
}

/**
 * What is left once a battle is over: the crew closes breaches and repairs machines, but a lost tile stays lost. A machine without any
 * floor left is in the reserve.
 * Then the shop opens.
 */
export function afterBattle(run: Run, battle: Battle): Run {
  const { live } = battle.fighters[0], { spoils, ransom } = gainsOf(battle, 0), { ship, loose } = wreckOf(live);
  const slots = slotsOn(ship, run.objects);
  const names = (alive: boolean) => live.crew.filter((m) => isAlive(m) === alive).map((m) => m.name);
  const rich = fill(cargoOf(live), "money", (spoils ?? ransom)?.money ?? 0, slots);
  const next: Run = {
    ...run, ship, hold: ransom ? fill(rich, "scrap", ransom.scrap, slots) : rich, crew: names(true), dead: [...run.dead, ...names(false)],
    met: run.met + 1, wins: run.wins + (isBeaten(battle, 1) ? 1 : 0), spoils,
  };
  return loose.reduce<Run>((now, { id }) => setAside(now, id), { ...next, shop: openShop(next, foeOf(next).tier) });
}
