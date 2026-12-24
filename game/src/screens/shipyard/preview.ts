import { type GameObject, isStorage, type MachineState, type Mode, modeOf, stateIn } from "../../sim/objects";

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
    return modeOf(object, chosen && this.trial?.id === object.id ? this.trial.mode : this.on ? "action" : "off");
  }

  state(object: GameObject, chosen: boolean): MachineState {
    const mode = this.mode(object, chosen);
    return stateIn(mode, mode === "off" || isStorage(object) ? 0 : object.levels ?? 0);
  }
}
