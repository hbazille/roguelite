import combat from "../../data/combat.json";
import { isWorking, specNow } from "./energy";
import type { LiveShip } from "./live";

/** The drones that guard the ship: those that can shoot now, and all of them. */
export function dronesOf(live: LiveShip): { ready: number; all: number } {
  const bays = live.machines.filter((m) => m.spec.guard && isWorking(live, m)), count = (of: (all: number, busy: number) => number) =>
    bays.reduce((sum, m) => sum + of(specNow(m).guard!.drones, m.state.busy.length), 0);
  return { ready: count((all, busy) => Math.max(0, all - busy)), all: count((all) => all) };
}

/** A drone that is ready shoots a target down. Returns false when there is none. */
export function shootDown(live: LiveShip): boolean {
  const bay = live.machines.find((m) => m.spec.guard && isWorking(live, m) && specNow(m).guard!.drones > m.state.busy.length);
  if (!bay) return false;
  bay.state.busy.push(bay.spec.guard!.seconds);
  bay.state.acting = combat.actionSeconds;
  return true;
}
