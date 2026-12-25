import combat from "../../data/combat.json";
import { berthsOf } from "./drones";
import { TIERS } from "../objects";
import { isWorking, levelOf, specNow, statusOf } from "./energy";
import { stockOf, take } from "./hold";
import type { LiveShip, Machine } from "./live";
import { t, translate } from "../../text";

/** Seconds between two shots of one salvo: they never fly on top of each other. */
export const SALVO = combat.salvoSeconds;
/** Seconds that a beam lasts: it does its damage at the end. */
export const BEAM = combat.beamSeconds;

/** The player can order its action. */
export const hasAction = ({ spec }: Machine) => spec.reload !== undefined;
export const isReady = ({ spec, state }: Machine) => spec.reload !== undefined && state.charge >= spec.reload;

/** Why a machine cannot do its action now, or nothing. */
export function whyIdle(live: LiveShip, machine: Machine): string | undefined {
  const { spec, object } = machine;
  if (!isWorking(live, machine)) return t("{name}: {text}", { name: object.name, text: t(statusOf(live, machine)) });
  if (!isReady(machine)) return t("{name} is not ready", { name: object.name });
  if (spec.guard && !berthsOf(machine)) return t("Every drone is already out");
  return spec.ammo && !stockOf(live, spec.ammo) ? t("No {name} left", { name: translate(spec.ammo) }) : undefined;
}

/** A machine does what it is made for. Returns why it cannot, or nothing. */
export function act(live: LiveShip, machine: Machine): string | undefined {
  const { spec, state } = machine, refused = whyIdle(live, machine);
  if (refused) return refused;
  state.charge = 0;
  state.acting = combat.actionSeconds;
  const { shot, shots = 1, ammo } = specNow(machine), tier = Math.min(TIERS.length, levelOf(machine));
  if (spec.hacks) live.events.push({ type: "hack", machine });
  if (spec.guard) while (berthsOf(machine) && take(live, spec.ammo!, 1)) state.launched++;
  // The last ones left are fired, even if they are too few.
  if (shot) for (let i = 0; i < shots && (!ammo || take(live, ammo, 1)); i++) live.events.push({ type: "shot", machine, shot, tier });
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
