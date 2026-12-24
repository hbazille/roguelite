import { isShield, isStorage, type MachineState } from "../objects";
import { needed } from "../ship";
import { isWorking, levelsWon } from "./energy";
import type { LiveShip, Machine } from "./live";
import { shieldOf } from "./shield";

/** What each machine is seen doing, by index. */
export function shownStates(live: LiveShip): MachineState[] {
  const { level, full } = shieldOf(live);
  let off = full - level;
  return live.machines.map((machine) => {
    const { object, spec, state } = machine, powered = isWorking(live, machine);
    const shield = powered && isShield(object) ? (object.levels ?? 0) + levelsWon(machine) : 0, dark = Math.min(off, shield);
    off -= dark;
    return { powered, active: powered && (state.acting > 0 || !!spec.constant), level: isStorage(object) ? state.slots.length : shield - dark };
  });
}

/** Names of what the ship lacks to fly: absent, or not working. */
export function lacksOf(live: LiveShip): string[] {
  const works = (component: string) => live.machines.some((m: Machine) => m.object.component === component && isWorking(live, m));
  return needed(live.ship, live.objects).filter((n) => !works(n.component)).map((n) => n.name);
}
