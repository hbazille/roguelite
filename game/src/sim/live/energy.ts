import { type Spec, specOf } from "../ship";
import type { LiveShip, Machine } from "./live";

/** What stops a machine, the most serious first, or `running`. */
export type Status = "destroyed" | "broken" | "cut off" | "off" | "no energy" | "hacked" | "ionized" | "running";

/** Its tier, without the levels turned off by ion shots. At zero, it does nothing. */
export const levelOf = ({ object, state }: Machine) => (object.tier ?? 1) - state.ionized.length;

/** What it can do now: an ionized machine works as one of a lower tier. */
export const specNow = (machine: Machine): Spec =>
  machine.state.ionized.length && levelOf(machine) > 0 ? specOf({ ...machine.object, tier: levelOf(machine) }) : machine.spec;

/** It takes or gives energy. The others, as the storages, always work. */
export const hasSwitch = ({ spec }: Machine) => !!spec.needs || !!spec.gives;
export const isSwitchedOn = (live: LiveShip, machine: Machine) => !hasSwitch(machine) || live.state.queue.includes(machine.index);

export function statusOf(live: LiveShip, machine: Machine): Status {
  const { spec, state, tiles } = machine;
  if (tiles.some((t) => t.state.structure <= 0)) return "destroyed";
  if (state.structure <= 0) return "broken";
  if (!tiles.every((t) => t.state.linked)) return "cut off";
  if (!isSwitchedOn(live, machine)) return "off";
  if (spec.needs && !state.powered) return "no energy";
  if (state.hacked > 0) return "hacked";
  return levelOf(machine) <= 0 ? "ionized" : "running";
}

export const isWorking = (live: LiveShip, machine: Machine) => statusOf(live, machine) === "running";

/** Sum of a property over the machines that work. */
export const totalOf = (live: LiveShip, property: "gives" | "carries" | "oxygen" | "hacks") =>
  live.machines.reduce((sum, m) => sum + (m.spec[property] && isWorking(live, m) ? specNow(m)[property]! : 0), 0);

/** The reserve of the ship, and what its machines take from it. */
export function energyOf(live: LiveShip): { given: number; used: number } {
  return { given: totalOf(live, "gives"), used: live.machines.reduce((sum, m) => sum + (m.state.powered ? m.spec.needs ?? 0 : 0), 0) };
}

/** Shares the reserve between the machines switched on, in the order of the queue. Those that get nothing wait for more energy. */
export function shareEnergy(live: LiveShip) {
  for (const { state } of live.machines) state.powered = false;
  let left = totalOf(live, "gives");
  for (const index of live.state.queue) {
    const machine = live.machines[index]!, { needs } = machine.spec;
    // An ionized or hacked machine keeps its share: it is back in a moment.
    const canRun = !["destroyed", "broken", "cut off"].includes(statusOf(live, machine));
    if (!needs || !canRun || needs > left) continue;
    machine.state.powered = true;
    left -= needs;
  }
}

/** Switches a machine on or off. Returns why it is refused, or nothing. */
export function switchMachine(live: LiveShip, machine: Machine, on: boolean): string | undefined {
  const { queue } = live.state, { spec, index } = machine;
  if (!hasSwitch(machine) || on === queue.includes(index)) return undefined;
  if (!on) queue.splice(queue.indexOf(index), 1);
  else {
    const status = statusOf(live, machine);
    if (status !== "off") return `${machine.object.name}: ${status}`;
    const { given, used } = energyOf(live);
    if ((spec.needs ?? 0) > given - used) return `${machine.object.name} needs ${spec.needs} energy, ${given - used} left`;
    queue.push(index);
  }
  shareEnergy(live);
  return undefined;
}
