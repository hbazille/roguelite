import rules from "../../data/run.json";
import { type Cargo, fill, slotsFor } from "../live";
import { isStorage, type Objects, objectOf } from "../objects";
import { type PlacedComponent, type Ship, specOf } from "../ship";
import type { Run } from "./run";

const slotsIn = (objects: Objects, { id }: PlacedComponent) => {
  const object = objectOf(objects, id);
  return isStorage(object) ? object.levels ?? 0 : 0;
};

/** Storage slots of a ship, once repaired. */
export const slotsOn = (ship: Ship, objects: Objects) => ship.components.reduce((sum, c) => sum + slotsIn(objects, c), 0);

/** Slots taken in one storage of a ship: they fill one after the other, as in a battle. */
export function takenIn(ship: Ship, objects: Objects, hold: Cargo, storage: PlacedComponent): number {
  const place = ship.components.indexOf(storage);
  if (place < 0) return 0;
  const before = slotsOn({ ...ship, components: ship.components.slice(0, place) }, objects);
  return Math.min(slotsIn(objects, storage), Math.max(0, slotsFor(hold) - before));
}

/** The hold with one more item, or nothing when it has no room. */
export function withOneMore({ hold, ship, objects }: Run, item: string): Cargo | undefined {
  const next = fill(hold, item, 1, slotsOn(ship, objects));
  return (next[item] ?? 0) > (hold[item] ?? 0) ? next : undefined;
}

/** The hold with all that it has room for. */
export const stockUp = (hold: Cargo, ammo: Cargo, slots: number): Cargo =>
  Object.entries(ammo).reduce((now, [id, count]) => fill(now, id, count, slots), hold);

/** What a ship takes of `stock`: only what its machines use. When its storages are too small, each kind has its part of them. */
export function supplyOf(ship: Ship, objects: Objects, stock: Cargo): Cargo {
  const used = new Set<string>(ship.components.flatMap((c) => specOf(objectOf(objects, c.id)).ammo ?? [])), slots = slotsOn(ship, objects);
  const wanted = Object.fromEntries(Object.entries(stock).filter(([id]) => used.has(id))), all = slotsFor(wanted);
  const shared = Object.entries(wanted).reduce<Cargo>((now, [id, count]) => {
    const part = Math.max(1, Math.floor(slots * slotsFor({ [id]: count }) / all));
    return fill(now, id, count, Math.min(slots, slotsFor(now) + part));
  }, {});
  // The places left by the rounding.
  return Object.entries(wanted).reduce((now, [id, count]) => fill(now, id, count - (now[id] ?? 0), slots), shared);
}

/** Components that the reserve can hold. */
export const RESERVE_SIZE = rules.reserve;

const countOf = (reserve: Cargo) => Object.values(reserve).reduce((sum, count) => sum + count, 0);
export const isFull = (reserve: Cargo) => countOf(reserve) >= RESERVE_SIZE;
/** Components in excess: only a battle can do this, when machines lose all their floor. They must be sorted before the jump. */
export const surplusOf = (reserve: Cargo) => Math.max(0, countOf(reserve) - RESERVE_SIZE);

/** Puts a component in the reserve, without a look at its room: the caller checks it, but for what falls there in a battle. */
export const setAside = (run: Run, id: string): Run => ({ ...run, reserve: { ...run.reserve, [id]: (run.reserve[id] ?? 0) + 1 } });

/** Leaves one component of the reserve behind, for good. Returns the same run when there is none. */
export function abandon(run: Run, id: string): Run {
  const count = run.reserve[id] ?? 0;
  return count > 0 ? { ...run, reserve: { ...run.reserve, [id]: count - 1 } } : run;
}

/** Throws items away, to make room. */
export const throwAway = (run: Run, item: string, count: number): Run =>
  ({ ...run, hold: { ...run.hold, [item]: Math.max(0, (run.hold[item] ?? 0) - count) } });
