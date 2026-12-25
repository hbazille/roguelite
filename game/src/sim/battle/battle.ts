import { type Cargo, give, type HackTarget, type LiveEvent, type LiveShip, type Machine, type Order } from "../live";
import type { Position, Shot, Side } from "../ship";
import { t } from "../../text";

/** Where a weapon shoots: a tile of the other ship, and the side the shots fly to. */
export interface Aim { position: Position; toward: Side }

/** A ship in a battle. */
export interface Fighter {
  readonly live: LiveShip;
  /** What each weapon or hacking station aims at, by index of the machine. */
  readonly aims: Map<number, Aim | HackTarget>;
  /** The game commands it. */
  readonly isCaptain: boolean;
  /** What a captain chose when the battle turned badly: pay for its life then flee, or fight to the end. */
  lastStand?: "flee" | "fight";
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
  /** What a ship offers for its life. Everything waits for the answer of the other one. */
  offer?: { by: number; ransom: Ransom };
  end?: End;
}

/** What a ship that can no longer win pays to leave. */
export interface Ransom { money: number; scrap: number }

/** How a battle ended: one ship has lost, has jumped away, or has paid for its life. */
export type End = { reason: string } & ({ winner: number; spoils?: Spoils } | { fled: number } | { spared: number; ransom: Ransom });

/** What the winner finds on the other ship, unless its reactor has exploded: it takes one of the components, or the scrap. */
export interface Spoils {
  /** Ids of the objects that are not broken. Never a reactor. */
  components: string[];
  scrap: number;
  /** Missiles and drones that come with the scrap. */
  ammo: Cargo;
  /** Found in any case. */
  money: number;
}

export type BattleOrder = Order | { do: "aim"; machine: number; at: Aim | HackTarget } | { do: "answer"; accept: boolean };

/** It acts on the other ship, so it needs a target. */
export const needsAim = ({ spec }: Machine) => !!spec.shot || !!spec.hacks;

/** The first ship is the player's, the second one is commanded by the game, unless `captains` says otherwise. */
export function startBattle(first: LiveShip, second: LiveShip, captains = [false, true]): Battle {
  const fighter = (live: LiveShip, isCaptain = false): Fighter => ({ live, aims: new Map(), isCaptain, events: [] });
  return { fighters: [fighter(first, captains[0]), fighter(second, captains[1])], flights: [] };
}

/** Gives an order to a ship of the battle. Returns why it is refused, or nothing. */
export function giveIn(battle: Battle, who: number, order: BattleOrder): string | undefined {
  const { live, aims } = battle.fighters[who]!;
  if (order.do === "answer") return answer(battle, who, order.accept);
  if (order.do === "aim") {
    aims.set(order.machine, order.at);
    return undefined;
  }
  const isAction = order.do === "act" || order.do === "auto" && order.on;
  if (isAction && needsAim(live.machines[order.machine]!) && !aims.has(order.machine)) return t("Choose a target first");
  return give(live, order);
}

/** The other ship pays and leaves, or the battle goes on. */
function answer(battle: Battle, who: number, accept: boolean): string | undefined {
  const { offer } = battle;
  if (!offer || offer.by === who) return t("Nobody offers anything");
  if (accept) battle.end = { spared: offer.by, ransom: offer.ransom, reason: t("Paid for its life") };
  battle.offer = undefined;
  return undefined;
}
