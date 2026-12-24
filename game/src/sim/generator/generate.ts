import generation from "../../data/generation.json";
import { isShield, type Objects, objectOf } from "../objects";
import { needed, outOfReach, problems, type Ship, SHIELD_MAX } from "../ship";
import { MACHINES, Machines, type Ways } from "./machines";
import { Random } from "../random";
import { roomsOf } from "./rooms";
import { floorOf, SHAPES } from "./shapes";

type Range = [least: number, most: number];

interface Size {
  name: string;
  /** Floor tiles. */
  tiles: Range;
  nozzles: Range;
  /** Sum of the tiers of its weapons. */
  firepower: Range;
  /** The most weapons in T4. A little more in the lower tiers, as for `most`. */
  guns: number;
  reactors: number;
}

/** What a ship is made for. */
interface Style {
  name: string;
  about: string;
  /** Multiplies the firepower and the nozzles of its size. */
  guns: number;
  speed: number;
  /** Shares of each weapon: all of them are on the ship. */
  weapons: Record<string, number>;
  /** Chances of the other machines. */
  systems: Record<string, number>;
}

export const SIZES = generation.sizes as Record<string, unknown> as Record<string, Size>;
export const STYLES = generation.styles as Record<string, unknown> as Record<string, Style>;

/** What to ask for. The same recipe always gives the same ship. */
export interface Recipe {
  seed: number;
  size: string;
  /** Tier of the hull, the walls and the best machines. */
  tier: number;
  /** Chosen by the seed when missing. */
  style?: string;
  shape?: string;
}

export interface GeneratedShip { ship: Ship; style: string; shape: string }

/** Drawings to try before giving up. A few are enough. */
const TRIES = 200;

/** A whole ship, ready to fly, that follows the building rules, where the crew can go everywhere. */
export function generateShip(recipe: Recipe, objects: Objects): GeneratedShip {
  const random = new Random(recipe.seed);
  // Always drawn, so that choosing one by hand does not change the rest.
  const anyStyle = random.pick(Object.keys(STYLES)), anyShape = random.pick(Object.keys(SHAPES));
  const style = recipe.style ?? anyStyle, shape = recipe.shape ?? anyShape;
  for (let i = 0; i < TRIES; i++) {
    const ship = build(shape, SIZES[recipe.size]!, STYLES[style]!, recipe.tier, objects, random);
    if (!ship || problems(ship, objects).length || needed(ship, objects).some((n) => !n.found)) continue;
    const { tiles, components } = outOfReach(ship, objects);
    if (!tiles.length && !components.length) return { ship, style, shape };
  }
  throw new Error(`No ship for ${JSON.stringify(recipe)}`);
}

function build(shape: string, size: Size, style: Style, tier: number, objects: Objects, random: Random): Ship | undefined {
  const floor = floorOf(shape, size.tiles, random);
  if (!floor) return undefined;
  const machines = new Machines(floor, objects, random), order = Object.values(SIZES).indexOf(size);
  const addIn = (component: string, tier: number, ways: Ways) => machines.add(component, tier, ways).map((c) => objectOf(objects, c.id));
  // A few machines are of the tier below: ships are patched up.
  const add = (component: string, ways: Ways) => addIn(component, tier > 1 && random.chance(generation.lowerTier) ? tier - 1 : tier, ways);
  const placed = (component: string) => machines.placed.map((c) => objectOf(objects, c.id)).filter((o) => o.component === component);
  const count = (component: string) => placed(component).length;
  // Machines of a low tier are smaller: there is room for more.
  const many = (most: number) => Math.ceil(most * (1 + (4 - tier) * .2));
  const between = ([least, most]: Range, times: number) => Math.max(1, Math.round(random.between(least, most) * times));

  // The stern, the bow, then the edges: what has the fewest places goes first.
  for (let left = between(size.nozzles, style.speed); left > 0;) {
    // Always balanced: in the middle, or on both sides.
    const engines = left <= tier ? addIn("thruster_engine", Math.max(left, tier - 1), { axis: 2, pair: 0 })
      : addIn("thruster_engine", tier, { axis: random.pick([0, 2]), pair: 1 });
    if (!engines.length) break;
    left -= engines.reduce((sum, e) => sum + e.tier!, 0);
  }
  if (!count("thruster_engine") || !add("nerve_bridge", { axis: 2, side: 0 }).length) return undefined;

  const kinds = Object.keys(style.weapons);
  let power = between(size.firepower, style.guns), guns = Math.max(many(size.guns), kinds.length);
  while (kinds.some((k) => !count(k)) || power > 0 && guns > 0) {
    // The weapon that is the furthest from its share.
    const next = kinds.reduce((a, b) => count(b) / style.weapons[b]! < count(a) / style.weapons[a]! ? b : a);
    const others = kinds.filter((k) => k !== next && !count(k)).length;
    const added = add(next, { axis: 0, side: -1.5, ...(power >= tier * (2 + others) && guns >= 2 + others && { pair: 1 }) });
    if (!added.length) {
      if (kinds.some((k) => !count(k))) return undefined;
      break;
    }
    power -= added.reduce((sum, w) => sum + w.tier!, 0);
    guns -= added.length;
  }

  for (let i = 0; i < size.reactors; i++) if (!add("power_reactor", { axis: .8, side: 0 }).length && !i) return undefined;
  if (!add("life_oxygen", { axis: 0, side: 0 }).length) return undefined;
  // Missiles and drones are kept in storage.
  if ((count("weapon_rocket") || count("weapon_drone_bay")) && !add("nerve_storage", { axis: 0, side: 0 }).length) return undefined;

  // The rest, until the ship is full enough. What is left is corridors.
  const systems = { ...style.systems }, full = floor.length * random.between(...generation.filled as Range);
  while (machines.used < full && Object.keys(systems).length) {
    const next = random.weighted(systems), most = many(MACHINES[next]!.most![order]!);
    const shield = placed(next).filter(isShield).reduce((sum, o) => sum + o.levels!, 0);
    const enough = count(next) >= most || shield >= SHIELD_MAX;
    const ways: Ways = { axis: .4, side: 0, ...(count(next) + 2 <= most && order > 1 && { pair: .3 }) };
    if (enough || !add(next, ways).length) delete systems[next];
  }

  const upgrades = roomsOf(floor, machines.placed, objects, tier, random);
  return { tiles: floor.map((position) => ({ position })), components: machines.placed, upgrades, hull: tier };
}
