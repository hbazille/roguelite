import components from "../../data/components.json";
import type { GameObject, MachineState } from "../objects";

/** The most levels a shield can have, whatever the number of generators. */
export const SHIELD_MAX = components.shield_generator.maxLevel;

/** Levels of the shield of a ship: one per charge of its running generators. */
export function shieldLevel(machines: { object: GameObject; state: MachineState }[]) {
  const charges = machines.reduce((sum, { object, state }) => sum + (object.component === "shield_generator" && state.powered ? state.level : 0), 0);
  return Math.min(SHIELD_MAX, charges);
}
