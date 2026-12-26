import { isWorking, type LiveShip, type Machine } from "../../../sim/live";
import type { Position, Side } from "../../../sim/ship";
import { t } from "../../../text";
import type { Helm } from "../../flight/helm";
import type { Signpost } from "../lesson";

// Short words for the lessons on a ship that lives.

/** The first machine of this kind. */
export function machineOf(live: LiveShip, component: string): Machine {
  const machine = live.machines.find((m) => m.object.component === component);
  if (!machine) throw new Error(`No ${component} on this ship`);
  return machine;
}

export const isRunning = (live: LiveShip, component: string) => isWorking(live, machineOf(live, component));
export const tilesUnder = (machine: Machine): Position[] => machine.tiles.map((t) => t.position);

/** The button that gives energy to a machine. */
export const switchOf = (component: string): Signpost => ({ click: `[data-component="${component}"] .switch` });

/** The button that stops time, or starts it again. */
export const PAUSE: Signpost = { click: ".pause" };
/** The card of a machine that acts, with the bar of its cycle. */
export const cardOf = (component: string) => `[data-component="${component}"] .gun`;

/** Someone who is selected takes every click on the ship: how to deselect them, before anything else is clicked. Nothing when nobody is. */
export const freeHand = ({ member }: Helm): Signpost | undefined => member &&
  { tell: t("Deselect {name} first: press Escape, or right-click.", { name: member.name }) };

/** Someone to choose, then where to send them, then time to start when it is stopped: they only walk and work while it passes. */
export function sendTo({ live, clock, member }: Helm, tiles: Position[]): Signpost {
  const stations = tiles.map((tile) => live.machineOn.get(tile.join())?.index).filter((index) => index !== undefined);
  const isSent = live.crew.some(({ state }) => state.path.length || state.station !== undefined && stations.includes(state.station));
  if (!clock.speed && isSent) return PAUSE;
  return member ? { own: { tiles } } : { click: ".member" };
}

/** The red target of a weapon, then the tiles to shoot at. `toward`: a missile then asks for its side, by an arrow around the enemy. */
export function aimAt(helm: Helm, component: string, tiles: Position[], toward?: Side): Signpost {
  const { weapon, tile } = helm.aiming;
  if (weapon?.object.component !== component) return { click: `[data-component="${component}"] .aim-at` };
  return tile ? { click: `.from.${toward}` } : { foe: { tiles } };
}

/** What a weapon of the player aims at on the enemy. */
export function aimedBy({ battle, live }: Helm, component: string): Machine | undefined {
  const at = battle?.fighters[0].aims.get(machineOf(live, component).index);
  if (!battle || !at) return undefined;
  const foe = battle.fighters[1].live;
  return "position" in at ? foe.machineOn.get(at.position.join()) : "machine" in at ? foe.machines[at.machine] : undefined;
}

/** The ship of the enemy. */
export function foeOf({ battle }: Helm): LiveShip {
  if (!battle) throw new Error("No enemy in this lesson");
  return battle.fighters[1].live;
}
