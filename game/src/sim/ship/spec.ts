import components from "../../data/components.json";
import type { GameObject } from "../objects";

/** What a component endures and does, at its tier. Every property but `structure` is optional: a component is the sum of its properties. */
export interface Spec {
  /** Points of structure. At zero, it is broken. */
  structure: number;
  /** Energy it takes from the reserve of the ship to run. */
  needs?: number;
  /** Energy it adds to the reserve. */
  gives?: number;
  /** Tiles that this engine can carry in a jump. What is left once the whole ship is carried helps to dodge. */
  carries?: number;
  oxygen?: number;
  /** Strength of its hacking, to attack and to defend. */
  hacks?: number;
  /** Added to the defense against hacking, never to the attack. */
  firewall?: number;
  /** What it shows of another ship: see Sight in sim/live. */
  sight?: number;
  /** Seconds to be ready again after its action. Without it, there is nothing to order. */
  reload?: number;
  /** It does its action as long as it runs. */
  constant?: boolean;
  /** Item of the storage used by each shot, or by each drone launched. */
  ammo?: "rocket" | "drone";
  shot?: Shot;
  /** Shots of one action. One without it. */
  shots?: number;
  /** Drones that shoot down what comes at the ship. Each one needs some seconds before the next target. */
  guard?: { drones: number; seconds: number };
  effect?: Effect;
}

/** What a shot does where it lands: weapons only differ by these properties. */
export interface Shot {
  /** Its images, when it is not a beam. */
  look: string;
  /** One line of light from the gun to what it hits, instead of something that flies. */
  beam?: boolean;
  /** Seconds it flies, instead of `flightSeconds` in combat.json. */
  flight?: number;
  /** Loses one point per active level of the shield. The shield loses nothing. */
  damage?: number;
  /** Tiles hit in a line. One without it. */
  tiles?: number;
  /** Levels turned off for a moment: those of the shield, or without a shield those of the machine on the tile. */
  ion?: number;
  ignoresShield?: boolean;
  /** Its tier against the floor, whose tier is the one of the hull: see floorShareOf() in sim/live. Without it, the floor takes nothing. */
  breaksFloor?: number;
  /** Flies straight in from the edge of the ship, and stops at the first tile on its way. */
  fromEdge?: boolean;
  /** A ship with strong engines can avoid it. */
  canBeDodged?: boolean;
  /** Drones can stop it: its tier against them, see shootDown() in sim/live. */
  canBeShotDown?: number;
  /** Health taken from the crew on the tile, per point of damage. */
  hurtsCrew?: number;
  /** Odds to start a fire, or to open a breach, from 0 to 1. */
  fire?: number;
  breach?: number;
}

/** What a component does around it. */
export interface Effect {
  does: string;
  /** A distance in tiles, or the whole ship. */
  range: number | "ship";
}

const COMPONENTS = components as Record<string, unknown>;

/** The rules of a component at its tier. In components.json, a list is always one value per tier, at any depth: a new property needs nothing here. */
export function specOf({ component, tier = 1 }: GameObject): Spec {
  const rules = COMPONENTS[component];
  if (!rules) throw new Error(`No rules for ${component} in components.json`);
  return atTier(rules, tier) as Spec;
}

/** A crew member makes a legendary machine even better: one more step, as large as the last one. */
function beyond(steps: unknown[]) {
  const [before, last] = steps.slice(-2);
  return typeof before === "number" && typeof last === "number" ? 2 * last - before : last;
}

function atTier(value: unknown, tier: number): unknown {
  if (Array.isArray(value)) return tier <= value.length ? value[tier - 1] : beyond(value);
  if (typeof value !== "object" || !value) return value;
  return Object.fromEntries(Object.entries(value).map(([name, inner]) => [name, atTier(inner, tier)]));
}
