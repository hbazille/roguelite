import combat from "../../data/combat.json";
import { isWorking, specNow } from "./energy";
import type { LiveShip, Machine } from "./live";

/** Drones that a bay commands: those it launched, as many as its level allows. */
const guardsOf = (bay: Machine) => Math.min(bay.state.launched, specNow(bay).guard!.drones);
/** Drones that it can still launch at its level. */
export const berthsOf = (bay: Machine) => Math.max(0, specNow(bay).guard!.drones - bay.state.launched);
const baysOf = (live: LiveShip) => live.machines.filter((m) => m.spec.guard && isWorking(live, m));

/** The drones that guard the ship: those that can shoot now, and all of them. */
export function dronesOf(live: LiveShip): { ready: number; all: number } {
  const count = (of: (bay: Machine) => number) => baysOf(live).reduce((sum, bay) => sum + of(bay), 0);
  return { ready: count((bay) => Math.max(0, guardsOf(bay) - bay.state.busy.length)), all: count(guardsOf) };
}

/** A drone that is ready shoots a target down. Returns false when there is none. */
export function shootDown(live: LiveShip): boolean {
  const bay = baysOf(live).find((m) => guardsOf(m) > m.state.busy.length);
  if (!bay) return false;
  bay.state.busy.push(bay.spec.guard!.seconds);
  bay.state.acting = combat.actionSeconds;
  return true;
}
