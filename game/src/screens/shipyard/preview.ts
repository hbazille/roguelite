import type { PlacedComponent } from "../../sim/ship";
import { type GameObject, isStorage, type MachineState, type Mode, modeOf, stateIn } from "../../sim/objects";

/** What the machines of the yard are shown doing: all of them follow "Activate", and the one looked at can be tried alone. */
export class Preview {
  on = false;
  private trial?: { id: string; mode: Mode };

  /** `takenIn`: how many slots are taken in a storage. Without it, they are all empty. */
  constructor(private changed: () => void, private takenIn: (storage: PlacedComponent) => number = () => 0) {}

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

  /** `placed`: the one of the ship. A new one is empty. */
  state(object: GameObject, chosen: boolean, placed?: PlacedComponent): MachineState {
    const mode = this.mode(object, chosen);
    // What a storage holds is always there to see, whatever the ship is doing.
    if (isStorage(object)) return stateIn(mode, placed ? this.takenIn(placed) : 0);
    return stateIn(mode, mode === "off" ? 0 : object.levels ?? 0);
  }
}
