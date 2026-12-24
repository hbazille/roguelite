import combat from "../../data/combat.json";
import { isWorking, specNow, statusOf } from "./energy";
import { stockOf, take } from "./hold";
import type { LiveShip, Machine } from "./live";

/** The player can order its action. */
export const hasAction = ({ spec }: Machine) => spec.reload !== undefined;
export const isReady = ({ spec, state }: Machine) => spec.reload !== undefined && state.charge >= spec.reload;

/** A machine does what it is made for. Returns why it cannot, or nothing. */
export function act(live: LiveShip, machine: Machine): string | undefined {
  const { spec, state, object } = machine;
  if (!isWorking(live, machine)) return `${object.name}: ${statusOf(live, machine)}`;
  if (!isReady(machine)) return `${object.name} is not ready`;
  if (spec.ammo && !stockOf(live, spec.ammo)) return `No ${spec.ammo} left`;
  state.charge = 0;
  state.acting = combat.actionSeconds;
  const { shot, shots = 1, ammo } = specNow(machine);
  if (spec.hacks) live.events.push({ type: "hack", machine });
  // The last ones left are fired, even if they are too few.
  if (shot) for (let i = 0; i < shots && (!ammo || take(live, ammo, 1)); i++) live.events.push({ type: "shot", machine, shot });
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
