import combat from "../../data/combat.json";
import { give, isAlive, isDamaged, isSwitchedOn, isWorking, type LiveShip, type Machine, statusOf, STEP } from "../live";
import { type Battle, giveIn, needsAim } from "./battle";
import { aimAt, canHurt, hackTarget, isWorth } from "./targets";
import { flee } from "./truce";

/** Commands a ship as the game does: about once per second, it gives the orders that a player could give, with what its sensors show. */
export function command(battle: Battle, by: number) {
  const { live, aims } = battle.fighters[by]!, foe = battle.fighters[1 - by]!.live;
  if (Math.floor(live.state.seconds) === Math.floor(live.state.seconds - STEP)) return;
  keepArmed(live);
  sendCrew(battle, by);
  flee(battle, by);
  for (const machine of live.machines) {
    if (machine.spec.guard && !machine.state.auto) giveIn(battle, by, { do: "auto", machine: machine.index, on: true });
    if (!needsAim(machine) || isWorth(foe, aims.get(machine.index), machine)) continue;
    const at = machine.spec.hacks ? hackTarget(live, foe) : aimAt(live, foe, machine);
    if (!at) continue;
    giveIn(battle, by, { do: "aim", machine: machine.index, at });
    giveIn(battle, by, { do: "auto", machine: machine.index, on: true });
  }
}

/** A weapon that damages must run: the energy comes from what matters less. */
function keepArmed(live: LiveShip) {
  const guns = live.machines.filter((m) => m.state.structure > 0 && canHurt(live, m)), off = guns.find((m) => statusOf(live, m) === "off");
  if (!off || guns.some((m) => isWorking(live, m))) return;
  const rank = (m: Machine) => m.spec.shot?.damage ? 0 : 1 + combat.spareFirst.indexOf(m.object.component);
  const spare = live.machines.filter((m) => isSwitchedOn(live, m) && m.spec.needs && !guns.includes(m) && (m.spec.shot?.damage || rank(m) > 0));
  for (const machine of spare.sort((a, b) => rank(a) - rank(b))) {
    if (!give(live, { do: "switch", machine: off.index, on: true })) return;
    give(live, { do: "switch", machine: machine.index, on: false });
  }
  give(live, { do: "switch", machine: off.index, on: true });
}

/** Those who have nothing to do go where they are needed: a fire, a breach, a hole, a damaged machine, then a machine to work on. */
function sendCrew(battle: Battle, by: number) {
  const { live } = battle.fighters[by]!, tiles = [...live.tiles.values()], machines = live.machines.filter((m) => m.spec.needs);
  const going = new Set(live.crew.map((m) => m.state.station)), order = (m: Machine) => combat.startOrder.indexOf(m.object.component);
  const troubles = [
    ...tiles.filter((t) => t.state.fire > 0), ...tiles.filter((t) => t.state.breached), ...tiles.filter((t) => t.state.structure <= 0),
    ...live.machines.filter((m) => isDamaged(m) && !m.state.aside && !going.has(m.index)).sort((a, b) => order(a) - order(b))
      .flatMap((m) => m.tiles.slice(0, 1)),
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
