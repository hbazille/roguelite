import { type Cargo, fill, slotsFor } from "../live";
import { isStorage, type Objects, objectOf } from "../objects";
import type { PlacedComponent, Ship } from "../ship";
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

/** Puts a component in the reserve, where it takes no room. */
export const setAside = (run: Run, id: string): Run => ({ ...run, reserve: { ...run.reserve, [id]: (run.reserve[id] ?? 0) + 1 } });

/** Throws items away, to make room. */
export const throwAway = (run: Run, item: string, count: number): Run =>
  ({ ...run, hold: { ...run.hold, [item]: Math.max(0, (run.hold[item] ?? 0) - count) } });
