import combat from "../../data/combat.json";
import { isWorking, levelOf, specNow } from "./energy";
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

/** Part of a rocket that one shot destroys. A drone has the level of its bay: one shot is enough for its tier, then half as much for each tier above. */
export const droneShareOf = (drone: number, rocket: number) => Math.min(1, combat.droneShare * 2 ** (drone - rocket));

/**
 * The drones that are ready shoot at a target of this tier, one after the other, until it is destroyed. Returns those that shot, by their number
 * among all of them, and the part of the target that they destroy, from 0 to 1.
 */
export function shootDown(live: LiveShip, tier: number): { drones: number[]; part: number } {
  const { ready } = dronesOf(live), drones: number[] = [];
  let left = 1;
  for (const bay of baysOf(live).sort((a, b) => levelOf(b) - levelOf(a))) {
    while (left > 0 && guardsOf(bay) > bay.state.busy.length) {
      left = Math.max(0, left - droneShareOf(levelOf(bay), tier));
      bay.state.busy.push(bay.spec.guard!.seconds);
      bay.state.acting = combat.actionSeconds;
      // The first ones are those that stay ready.
      drones.push(ready - 1 - drones.length);
    }
  }
  return { drones, part: 1 - left };
}
