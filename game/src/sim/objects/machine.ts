import type { Part, Place } from "./catalog";

/** What a machine is doing. The simulation decides it, the view only shows it. */
export interface MachineState {
  /** It has energy and runs: pumps, fans and radars move. */
  powered: boolean;
  /** It does what it is made for at this moment: it shoots, launches, scans... Only while it runs. */
  active: boolean;
  /** Number of charges or stored items. */
  level: number;
}

/** `always`, `powered`, or the trigger of the machine: it only has one, so its name does not matter here. */
export const isOn = (trigger: string, state: MachineState) =>
  trigger === "always" || state.powered && (trigger === "powered" || state.active);

export const isVisible = (part: Part, place: Place, state: MachineState) =>
  part.visible === "level" ? (place.level ?? 1) <= state.level : isOn(part.visible, state);
