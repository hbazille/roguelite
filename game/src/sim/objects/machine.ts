import type { Part, Place } from "./catalog";

/** What a machine is doing. The simulation decides it, the view only shows it. */
export interface MachineState {
  /** Its trigger is on: it shoots, thrusts, scans... */
  active: boolean;
  /** Number of charges or stored items. */
  level: number;
}

/** A machine only has its own trigger, so its name does not matter here. */
export const isOn = (trigger: string, state: MachineState) => trigger === "always" || state.active;

export const isVisible = (part: Part, place: Place, state: MachineState) =>
  part.visible === "level" ? (place.level ?? 1) <= state.level : isOn(part.visible, state);
