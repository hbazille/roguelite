import { type GameObject, isStorage, type MachineState } from "../../sim/objects";

/** What a machine is shown doing: nothing, running, or doing what it is made for (its trigger). */
export type Mode = "off" | "running" | "action";

/** The trigger of a machine that does something at one moment. A machine that only runs has none. */
export const actionOf = ({ trigger }: GameObject) => trigger === "powered" ? undefined : trigger;

/** What the machines of the yard are shown doing: all of them follow "Activate", and the one looked at can be tried alone. */
export class Preview {
  on = false;
  private trial?: { id: string; mode: Mode };

  constructor(private changed: () => void) {}

  /** Activate the whole ship, or stop it. It ends the trial of one machine. */
  toggle = () => {
    this.on = !this.on;
    this.trial = undefined;
    this.changed();
  };

  /** Try one machine. */
  try(object: GameObject, mode: Mode) {
    this.trial = { id: object.id, mode };
    this.changed();
  }

  /** `chosen`: the machine is selected or in hand. */
  mode(object: GameObject, chosen: boolean): Mode {
    const mode = chosen && this.trial?.id === object.id ? this.trial.mode : this.on ? "action" : "off";
    return mode === "action" && !actionOf(object) ? "running" : mode;
  }

  state(object: GameObject, chosen: boolean): MachineState {
    const mode = this.mode(object, chosen), powered = mode !== "off";
    return { powered, active: mode === "action", level: powered && !isStorage(object) ? object.levels ?? 0 : 0 };
  }
}
