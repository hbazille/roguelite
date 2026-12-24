import type { GameObject, Part, Place } from "./catalog";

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

/** What a machine can be shown doing: nothing, running, or doing what it is made for (its trigger). */
export type Mode = "off" | "running" | "action";

/** The trigger of a machine that does something at one moment. A machine that only runs has none. */
export const actionOf = ({ trigger }: GameObject) => trigger === "powered" ? undefined : trigger;

/** The mode that a machine can follow: one that only runs has no action. */
export const modeOf = (object: GameObject, wanted: Mode): Mode => wanted === "action" && !actionOf(object) ? "running" : wanted;

export const stateIn = (mode: Mode, level: number): MachineState => ({ powered: mode !== "off", active: mode === "action", level });
