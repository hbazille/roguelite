import combat from "../../data/combat.json";
import {
  cargoOf, hackReach, type HackTarget, isImmune, isStanding, levelOf, type LiveShip, type Machine, machineAt, pickOne, Sight, sightOf, sweepOf, totalOf,
} from "../live";
import { type Position, SIDES } from "../ship";
import type { Aim } from "./battle";

// What a captain aims at, with what its sensors show.

/** A weapon that can still damage a ship, once everything is repaired and with energy. */
export const canHurt = (live: LiveShip, { spec, state }: Machine) => !!spec.shot?.damage && !state.aside && (!spec.ammo || !!cargoOf(live)[spec.ammo]);

/** Its target is still something to shoot at. A hacker chooses again after each action, and so does a gun that hit bare floor for nothing. */
export function isWorth(foe: LiveShip, at: Aim | HackTarget | undefined, { spec, state }: Machine) {
  if (!at) return false;
  if (!("position" in at)) return state.charge > 1;
  const machine = machineAt(foe, at.position);
  if (!isStanding(foe, at.position)) return false;
  return machine ? machine.state.structure > 0 : !!spec.shot?.breaksFloor || state.charge > 1;
}

/** A tile for a weapon: any of them, or a machine once the sensors show where they are. */
export function aimAt(live: LiveShip, foe: LiveShip, { spec }: Machine): Aim | undefined {
  const alive = foe.machines.filter((m) => m.state.structure > 0 && m.tiles.some((t) => isStanding(foe, t.position)));
  const { shot } = spec, isSwept = shot && !shot.fromEdge, known = sightOf(live) >= Sight.Machines;
  const toAim = (position: Position): Aim => ({ position, toward: isSwept ? sweepOf(foe, shot, position) : pickOne(live, SIDES) });
  if (sightOf(live) < Sight.Places || !alive.length) {
    const tiles = [...foe.tiles.values()].filter((t) => t.state.structure > 0);
    return tiles.length ? toAim(pickOne(live, tiles).position) : undefined;
  }
  // Knowing what they are, it prefers some of them.
  const weights: Record<string, number> = combat.preferredTargets;
  const useful = shot?.ion ? alive.filter((m) => !isImmune(m)) : alive;
  const wanted = known && useful.length ? useful.flatMap((m) => Array<Machine>(weights[m.object.component] ?? 1).fill(m)) : alive;
  return toAim(pickOne(live, pickOne(live, wanted).tiles.filter((t) => isStanding(foe, t.position))).position);
}

/** What a hacking station can take, a machine first. */
export function hackTarget(live: LiveShip, foe: LiveShip): HackTarget | undefined {
  const reach = hackReach(foe, totalOf(live, "hacks")), doors = [...foe.barriers].filter(([, b]) => b.upgrade.type === "door");
  const free = foe.machines.filter((m) => m.state.structure > 0 && levelOf(m) > 0 && !isImmune(m));
  if (reach >= 2 && free.length) return { machine: pickOne(live, free).index };
  return reach >= 1 && doors.length ? { door: pickOne(live, doors)[0] } : undefined;
}
