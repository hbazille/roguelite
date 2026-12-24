import { give, type HackTarget, type LiveEvent, type LiveShip, type Machine, type Order } from "../live";
import type { Position, Shot, Side } from "../ship";

/** Where a weapon shoots: a tile of the other ship, and the side the shots fly to. */
export interface Aim { position: Position; toward: Side }

/** A ship in a battle. */
export interface Fighter {
  readonly live: LiveShip;
  /** What each weapon or hacking station aims at, by index of the machine. */
  readonly aims: Map<number, Aim | HackTarget>;
  /** The game commands it. */
  readonly isCaptain: boolean;
  /** What happened to this ship, for those who show it. */
  events: LiveEvent[];
}

/** A shot on its way to the other ship. */
export interface Flight {
  /** The one that shot: 0 or 1. */
  by: number;
  shot: Shot;
  tier: number;
  aim: Aim;
  /** Seconds before it lands. */
  left: number;
}

/** Two ships that fight. As a living ship, it only changes by stepBattle() and command orders. */
export interface Battle {
  readonly fighters: readonly [Fighter, Fighter];
  flights: Flight[];
  end?: { winner: number; reason: string; spoils: Spoils };
}

/** What the winner finds on the other ship: it takes one of the components, or the scrap. */
export interface Spoils {
  /** Ids of the objects that are not broken. */
  components: string[];
  scrap: number;
  /** Its choice, once made. `lost`: the scrap that did not fit in the storages. */
  taken?: { component: string } | { scrap: number; lost: number };
}

export type BattleOrder = Order | { do: "aim"; machine: number; at: Aim | HackTarget };

/** It acts on the other ship, so it needs a target. */
export const needsAim = ({ spec }: Machine) => !!spec.shot || !!spec.hacks;

/** The first ship is the player's, the second one is commanded by the game, unless `captains` says otherwise. */
export function startBattle(first: LiveShip, second: LiveShip, captains = [false, true]): Battle {
  const fighter = (live: LiveShip, isCaptain = false): Fighter => ({ live, aims: new Map(), isCaptain, events: [] });
  return { fighters: [fighter(first, captains[0]), fighter(second, captains[1])], flights: [] };
}

/** Gives an order to a ship of the battle. Returns why it is refused, or nothing. */
export function giveIn({ fighters }: Battle, who: number, order: BattleOrder): string | undefined {
  const { live, aims } = fighters[who]!;
  if (order.do === "aim") {
    aims.set(order.machine, order.at);
    return undefined;
  }
  const isAction = order.do === "act" || order.do === "auto" && order.on;
  if (isAction && needsAim(live.machines[order.machine]!) && !aims.has(order.machine)) return "Choose a target first";
  return give(live, order);
}
