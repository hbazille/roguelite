import { act, reload } from "./action";
import type { Position } from "../ship";
import { shareEnergy, switchMachine } from "./energy";
import { liveCrew } from "./crew";
import { chargeJump, prepareJump } from "./drive";
import { turnDoor } from "./hacking";
import { breathe, burn } from "./hazards";
import type { LiveShip } from "./live";
import { walk } from "./walk";

/** What can be asked to a ship. The player, an enemy and a test all give the same orders. */
export type Order =
  | { do: "switch"; machine: number; on: boolean }
  | { do: "act"; machine: number }
  /** To act by itself as soon as it is ready. */
  | { do: "auto"; machine: number; on: boolean }
  /** Opens or closes a door, by its edgeKey(). */
  | { do: "door"; door: string }
  /** Sends someone of the crew to a tile, or to work on the machine that is there. */
  | { do: "walk"; member: number; to: Position }
  /** Gets ready to jump away from the battle, or stays. */
  | { do: "jump"; on: boolean };

/** Gives an order. Returns why it is refused, ready to be read, or nothing. */
export function give(live: LiveShip, order: Order): string | undefined {
  if (order.do === "door") return turnDoor(live, order.door);
  if (order.do === "walk") return walk(live, live.crew[order.member]!, order.to);
  if (order.do === "jump") return prepareJump(live, order.on);
  const machine = live.machines[order.machine];
  if (!machine) throw new Error(`No machine ${order.machine}`);
  switch (order.do) {
    case "switch": return switchMachine(live, machine, order.on);
    case "act": return act(live, machine);
    case "auto":
      machine.state.auto = order.on;
      return undefined;
  }
}

/** The life of a ship, always in this order. To add a mechanic (boarders...), add a function here. */
const SYSTEMS: ((live: LiveShip, seconds: number) => void)[] = [wearOff, liveCrew, shareEnergy, reload, burn, breathe, chargeJump];

/** Seconds of one step. Always the same, so that the same orders always give the same battle, on any computer. */
export const STEP = 1 / 30;

export function step(live: LiveShip) {
  live.state.seconds += STEP;
  for (const system of SYSTEMS) system(live, STEP);
}

/** The effects of ion shots end by themselves, and drones get ready again. */
function wearOff({ state, machines }: LiveShip, seconds: number) {
  const pass = (times: number[]) => times.map((left) => left - seconds).filter((left) => left > 0);
  state.shieldOff = pass(state.shieldOff);
  for (const machine of machines) {
    machine.state.ionized = pass(machine.state.ionized);
    machine.state.busy = pass(machine.state.busy);
    machine.state.hacked = pass(machine.state.hacked);
  }
}
