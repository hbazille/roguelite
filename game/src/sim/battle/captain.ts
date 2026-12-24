import combat from "../../data/combat.json";
import {
  give, hackReach, type HackTarget, isAlive, isStanding, isSwitchedOn, isWorking, levelOf, type LiveShip, type Machine, pickOne, Sight, sightOf,
  statusOf, STEP, stockOf, totalOf,
} from "../live";
import { SIDES } from "../ship";
import { type Aim, type Battle, giveIn, needsAim } from "./battle";

/** Commands a ship as the game does: about once per second, it gives the orders that a player could give, with what its sensors show. */
export function command(battle: Battle, by: number) {
  const { live, aims } = battle.fighters[by]!, foe = battle.fighters[1 - by]!.live;
  if (Math.floor(live.state.seconds) === Math.floor(live.state.seconds - STEP)) return;
  keepArmed(live);
  sendCrew(battle, by);
  for (const machine of live.machines) {
    if (!needsAim(machine) || isWorth(foe, aims.get(machine.index), machine)) continue;
    const at = machine.spec.hacks ? hackTarget(live, foe) : aimAt(live, foe);
    if (!at) continue;
    giveIn(battle, by, { do: "aim", machine: machine.index, at });
    giveIn(battle, by, { do: "auto", machine: machine.index, on: true });
  }
}

/** A weapon that damages must run: the energy comes from what matters less. */
function keepArmed(live: LiveShip) {
  const canHurt = ({ spec }: Machine) => !!spec.shot?.damage && (!spec.ammo || stockOf(live, spec.ammo) > 0);
  const guns = live.machines.filter(canHurt), off = guns.find((m) => statusOf(live, m) === "off");
  if (!off || guns.some((m) => isWorking(live, m))) return;
  const rank = (m: Machine) => m.spec.shot?.damage ? 0 : 1 + combat.spareFirst.indexOf(m.object.component);
  const spare = live.machines.filter((m) => isSwitchedOn(live, m) && m.spec.needs && !canHurt(m) && (m.spec.shot?.damage || rank(m) > 0));
  for (const machine of spare.sort((a, b) => rank(a) - rank(b))) {
    if (!give(live, { do: "switch", machine: off.index, on: true })) return;
    give(live, { do: "switch", machine: machine.index, on: false });
  }
  give(live, { do: "switch", machine: off.index, on: true });
}

/** Those who have nothing to do go where they are needed: a fire, a breach, a hole, a broken machine, then a machine to work on. */
function sendCrew(battle: Battle, by: number) {
  const { live } = battle.fighters[by]!, tiles = [...live.tiles.values()], machines = live.machines.filter((m) => m.spec.needs || m.spec.gives);
  const going = new Set(live.crew.map((m) => m.state.station)), order = (m: Machine) => combat.startOrder.indexOf(m.object.component);
  const troubles = [
    ...tiles.filter((t) => t.state.fire > 0), ...tiles.filter((t) => t.state.breached), ...tiles.filter((t) => t.state.structure <= 0),
    ...machines.filter((m) => m.state.structure <= 0 && !going.has(m.index)).flatMap((m) => m.tiles.slice(0, 1)),
  ].map((t) => t.position);
  const posts = machines.filter((m) => !going.has(m.index) && isWorking(live, m)).sort((a, b) => order(a) - order(b)).map((m) => m.tiles[0]!.position);
  for (const { index, state } of live.crew.filter((m) => isAlive(m))) {
    const isFree = state.task === "idle" || state.task === "works" && troubles.length > 0;
    if (!isFree) continue;
    // The first place that can be reached; a few tries are enough for one second.
    for (const to of [...troubles.splice(0, 3), ...(state.task === "idle" ? posts.splice(0, 3) : [])]) {
      if (!giveIn(battle, by, { do: "walk", member: index, to })) break;
    }
  }
}

/** Its target is still something to shoot at. A hacker chooses again after each action. */
function isWorth(foe: LiveShip, at: Aim | HackTarget | undefined, { state }: Machine) {
  if (!at) return false;
  if (!("position" in at)) return state.charge > 1;
  const machine = foe.machineOn.get(at.position.join());
  return isStanding(foe, at.position) && (!machine || machine.state.structure > 0);
}

function aimAt(live: LiveShip, foe: LiveShip): Aim | undefined {
  const sight = sightOf(live), alive = foe.machines.filter((m) => m.state.structure > 0 && m.tiles.some((t) => isStanding(foe, t.position)));
  const toward = pickOne(live, SIDES);
  if (sight < Sight.Places || !alive.length) {
    const tiles = [...foe.tiles.values()].filter((t) => t.state.structure > 0);
    return tiles.length ? { position: pickOne(live, tiles).position, toward } : undefined;
  }
  // Knowing what they are, it prefers some of them.
  const weights: Record<string, number> = combat.preferredTargets;
  const wanted = sight < Sight.Natures ? alive : alive.flatMap((m) => Array<Machine>(weights[m.object.component] ?? 1).fill(m));
  return { position: pickOne(live, pickOne(live, wanted).tiles.filter((t) => isStanding(foe, t.position))).position, toward };
}

function hackTarget(live: LiveShip, foe: LiveShip): HackTarget | undefined {
  const reach = hackReach(foe, totalOf(live, "hacks")), doors = [...foe.barriers].filter(([, b]) => b.upgrade.type === "door");
  const free = foe.machines.filter((m) => m.state.structure > 0 && levelOf(m) > 0);
  if (reach >= 2 && free.length) return { machine: pickOne(live, free).index };
  return reach >= 1 && doors.length ? { door: pickOne(live, doors)[0] } : undefined;
}
