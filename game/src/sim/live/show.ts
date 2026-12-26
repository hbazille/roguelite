import { isShield, isStorage, type MachineState } from "../objects";
import { needed } from "../ship";
import { isWorking, levelOf } from "./energy";
import type { LiveShip, Machine } from "./live";

/** What each machine is seen doing, by index. */
export function shownStates(live: LiveShip): MachineState[] {
  return live.machines.map((machine) => {
    const { object, spec, state } = machine, powered = isWorking(live, machine);
    const level = isStorage(object) ? state.slots.length : powered && isShield(object) ? levelOf(machine) : 0;
    return { powered, active: powered && (state.acting > 0 || !!spec.constant), level };
  });
}

/** Names of what the ship lacks to fly: absent, or not working. */
export function lacksOf(live: LiveShip): string[] {
  const works = (component: string) => live.machines.some((m: Machine) => m.object.component === component && isWorking(live, m));
  return needed(live.ship, live.objects).filter((n) => !works(n.component)).map((n) => n.name);
}
