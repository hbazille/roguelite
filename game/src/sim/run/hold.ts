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

/** Puts a component beside the ship: it waits there, without taking any room, until the jump. */
export const putOnDock = (run: Run, id: string): Run => ({ ...run, dock: { ...run.dock, [id]: (run.dock?.[id] ?? 0) + 1 } });

/** Keeps a component that is not on the ship: in the storage, or on the dock when it has no room there. */
export function setAside(run: Run, id: string): Run {
  const hold = withOneMore(run, id);
  return hold ? { ...run, hold } : putOnDock(run, id);
}

/** Puts a component of the dock in the storage, to keep it after the jump. Returns the same run when it has no room. */
export function stow(run: Run, id: string): Run {
  const count = run.dock?.[id] ?? 0, hold = count > 0 ? withOneMore(run, id) : undefined;
  return hold ? { ...run, hold, dock: { ...run.dock, [id]: count - 1 } } : run;
}

/** Throws items away, to make room. */
export const throwAway = (run: Run, id: string, count: number): Run =>
  ({ ...run, hold: { ...run.hold, [id]: Math.max(0, (run.hold[id] ?? 0) - count) } });

/** Throws away a component of the ship. Returns the same run when the storage is then too small. */
export function scrapComponent(run: Run, component: PlacedComponent): Run {
  const ship = removeComponent(run.ship, component);
  return slotsFor(run.hold) > slotsOn(ship, run.objects) ? run : { ...run, ship };
}
