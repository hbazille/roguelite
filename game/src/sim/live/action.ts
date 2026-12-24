import combat from "../../data/combat.json";
import { isWorking, specNow, statusOf } from "./energy";
import type { LiveShip, Machine } from "./live";

/** The player can order its action. */
export const hasAction = ({ spec }: Machine) => spec.reload !== undefined;
export const isReady = ({ spec, state }: Machine) => spec.reload !== undefined && state.charge >= spec.reload;

/** The items of the storages that work. */
export const stockOf = (live: LiveShip, item: string) =>
  live.machines.filter((m) => isWorking(live, m)).reduce((sum, m) => sum + m.state.items.filter((i) => i === item).length, 0);

function takeItem(live: LiveShip, item: string) {
  const storage = live.machines.find((m) => m.state.items.includes(item) && isWorking(live, m));
  storage?.state.items.splice(storage.state.items.indexOf(item), 1);
  return !!storage;
}

/** A machine does what it is made for. Returns why it cannot, or nothing. */
export function act(live: LiveShip, machine: Machine): string | undefined {
  const { spec, state, object } = machine;
  if (!isWorking(live, machine)) return `${object.name}: ${statusOf(live, machine)}`;
  if (!isReady(machine)) return `${object.name} is not ready`;
  if (spec.ammo && !stockOf(live, spec.ammo)) return `No ${spec.ammo} left`;
  state.charge = 0;
  state.acting = combat.actionSeconds;
  const { shot, shots = 1, ammo } = specNow(machine);
  // The last ones left are fired, even if they are too few.
  if (shot) for (let i = 0; i < shots && (!ammo || takeItem(live, ammo)); i++) live.events.push({ type: "shot", machine, shot });
  return undefined;
}

/** Machines get ready while they run, and lose it at the same pace when they stop. */
export function reload(live: LiveShip, seconds: number) {
  for (const machine of live.machines) {
    const { spec, state } = machine;
    state.acting = Math.max(0, state.acting - seconds);
    if (spec.reload === undefined) continue;
    state.charge = isWorking(live, machine) ? Math.min(spec.reload, state.charge + seconds) : Math.max(0, state.charge - seconds);
    if (state.auto && isReady(machine)) act(live, machine);
  }
}
