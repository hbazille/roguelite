import { type Cargo, fill, slotsFor } from "../live";
import { isStorage, type Objects, objectOf } from "../objects";
import { type PlacedComponent, removeComponent, type Ship } from "../ship";
import type { Run } from "./run";

/** Storage slots of a ship, once repaired. */
export const slotsOn = (ship: Ship, objects: Objects) =>
  ship.components.map((c) => objectOf(objects, c.id)).reduce((sum, o) => sum + (isStorage(o) ? o.levels ?? 0 : 0), 0);

/** The storage with one more item or spare component, or nothing when it has no room. */
export function withOneMore({ hold, ship, objects }: Run, id: string): Cargo | undefined {
  const next = fill(hold, id, 1, slotsOn(ship, objects));
  return (next[id] ?? 0) > (hold[id] ?? 0) ? next : undefined;
}

/** Sets a component aside: it waits in the reserve, without taking any room, until the jump. */
export const setAside = (run: Run, id: string): Run => ({ ...run, reserve: { ...run.reserve, [id]: (run.reserve?.[id] ?? 0) + 1 } });

/** Puts a component of the reserve in the storage, to keep it after the jump. Returns the same run when it has no room. */
export function stow(run: Run, id: string): Run {
  const count = run.reserve?.[id] ?? 0, hold = count > 0 ? withOneMore(run, id) : undefined;
  return hold ? { ...run, hold, reserve: { ...run.reserve, [id]: count - 1 } } : run;
}

/** Throws items away, to make room. */
export const throwAway = (run: Run, id: string, count: number): Run =>
  ({ ...run, hold: { ...run.hold, [id]: Math.max(0, (run.hold[id] ?? 0) - count) } });

/** Throws away a component of the ship. Returns the same run when the storage is then too small. */
export function scrapComponent(run: Run, component: PlacedComponent): Run {
  const ship = removeComponent(run.ship, component);
  return slotsFor(run.hold) > slotsOn(ship, run.objects) ? run : { ...run, ship };
}
