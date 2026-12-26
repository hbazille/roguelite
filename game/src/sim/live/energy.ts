import { type Spec, specOf } from "../ship";
import type { LiveShip, Machine } from "./live";
import { isReactor } from "../objects";
import { t } from "../../text";

/** What stops a machine, the most serious first, or `running`. */
export type Status = "in reserve" | "no floor" | "broken" | "cut off" | "damaged" | "off" | "no energy" | "hacked" | "ionized" | "running";

/** It lost some structure: it stops until it is whole again. A reactor, that nobody can repair, runs until it is destroyed. */
export const isDamaged = ({ object, spec, state }: Machine) => state.structure < spec.structure && !isReactor(object);

/** Neither ions nor hacking do anything to it: the heart of a ship only stops once it is destroyed. */
export const isImmune = ({ object }: Machine) => isReactor(object);

/** Its tier, with one more level when someone works on it, without those taken by ion shots and hacking. At zero, it does nothing. */
export const levelOf = ({ object, state }: Machine) =>
  Math.max(0, (object.tier ?? 1) + (state.manned ? 1 : 0) - state.ionized.length - state.hacked.length);
/** Levels won, or lost when it is negative. */
export const levelsWon = (machine: Machine) => levelOf(machine) - (machine.object.tier ?? 1);

/** What it can do now: it works as a machine of its level. */
export const specNow = (machine: Machine): Spec =>
  levelsWon(machine) && levelOf(machine) > 0 ? specOf({ ...machine.object, tier: levelOf(machine) }) : machine.spec;

/** It takes or gives energy. The others, as the storages, always work. */
export const hasSwitch = ({ spec }: Machine) => !!spec.needs || !!spec.gives;
export const isSwitchedOn = (live: LiveShip, machine: Machine) => !hasSwitch(machine) || live.state.queue.includes(machine.index);

export function statusOf(live: LiveShip, machine: Machine): Status {
  const { spec, state, tiles } = machine;
  if (state.aside) return "in reserve";
  if (tiles.some((t) => t.state.structure <= 0)) return "no floor";
  if (state.structure <= 0) return "broken";
  if (!tiles.every((t) => t.state.linked)) return "cut off";
  if (isDamaged(machine)) return "damaged";
  if (!isSwitchedOn(live, machine)) return "off";
  if (spec.needs && !state.powered) return "no energy";
  if (levelOf(machine) > 0) return "running";
  return state.hacked.length ? "hacked" : "ionized";
}

export const isWorking = (live: LiveShip, machine: Machine) => statusOf(live, machine) === "running";

/** It only waits to be switched on, for energy, or for the end of an attack. The others need the crew first. */
export const isUsable = (live: LiveShip, machine: Machine) => !["in reserve", "no floor", "broken", "cut off", "damaged"].includes(statusOf(live, machine));

/** Sum of a property over the machines that work. */
export const totalOf = (live: LiveShip, property: "gives" | "carries" | "oxygen" | "hacks" | "firewall") =>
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
    if (!needs || !isUsable(live, machine) || needs > left) continue;
    machine.state.powered = true;
    left -= needs;
  }
}

/** Switches a machine on or off. Returns why it is refused, or nothing. */
export function switchMachine(live: LiveShip, machine: Machine, on: boolean): string | undefined {
  const { queue } = live.state, { spec, index } = machine;
  if (!hasSwitch(machine) || on === queue.includes(index)) return undefined;
  if (!on) {
    queue.splice(queue.indexOf(index), 1);
    machine.state.launched = 0;
  }
  else {
    const status = statusOf(live, machine);
    if (status !== "off") return t("{name}: {text}", { name: machine.object.name, text: t(status) });
    const { given, used } = energyOf(live);
    const { needs = 0 } = spec, left = given - used;
    if (needs > left) return t("{name} needs {needs} energy, {left} left", { name: machine.object.name, needs, left });
    queue.push(index);
  }
  shareEnergy(live);
  return undefined;
}
