import generation from "../../data/generation.json";
import { isStorage, type Objects, objectOf, TIERS } from "../objects";
import { carriedBy, MAX_WEAPONS, needed, outOfReach, problems, type Ship } from "../ship";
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
  /** How many it carries, whatever their tier. */
  weapons: Range;
  /** Machines besides those it cannot do without. */
  systems: Range;
}

/** What a ship is made for. */
interface Style {
  name: string;
  about: string;
  /** Multiply the weapons and the nozzles of its size. */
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
  /** Odds that one of its machines, and no more, is of the tier above: something to take. Never, when missing. */
  prize?: number;
}

export interface GeneratedShip { ship: Ship; style: string; shape: string }

/** Drawings to try with one silhouette. A few are enough, most of the time. */
const TRIES = 200;
/** Drawings to try before giving up. */
const MOST = TRIES * 5;

/** A whole ship, ready to jump, with a storage, that follows the building rules, where the crew can go everywhere. */
export function generateShip(recipe: Recipe, objects: Objects): GeneratedShip {
  const random = new Random(recipe.seed);
  // Always drawn, so that choosing one by hand does not change the rest.
  const anyStyle = random.pick(Object.keys(STYLES)), anyShape = random.pick(Object.keys(SHAPES));
  const style = recipe.style ?? anyStyle;
  let shape = recipe.shape ?? anyShape;
  const hasPrize = !!recipe.prize && recipe.tier < TIERS.length && random.chance(recipe.prize);
  for (let i = 0; i < MOST; i++) {
    // Some silhouettes have hardly any place for the engines of a style: when nobody chose this one, others are tried.
    if (i >= TRIES && !recipe.shape) shape = random.pick(Object.keys(SHAPES));
    const prize = hasPrize ? random.pick([...Object.keys(STYLES[style]!.weapons), ...generation.prizes]) : undefined;
    const ship = build(shape, SIZES[recipe.size]!, STYLES[style]!, recipe.tier, objects, random, prize);
    if (!ship || problems(ship, objects).length || needed(ship, objects).some((n) => !n.found)) continue;
    if (carriedBy(ship, objects) < ship.tiles.length || !ship.components.some((c) => isStorage(objectOf(objects, c.id)))) continue;
    const { tiles, components } = outOfReach(ship, objects);
    if (!tiles.length && !components.length) return { ship, style, shape };
  }
  throw new Error(`No ship for ${JSON.stringify(recipe)}`);
}

/** From this tier down to the first one: older sensors are better than none when there is little room. */
const lowerTiers = (tier: number) => TIERS.filter((t) => t <= tier).reverse();

/** `prize`: the component whose first machine is of the tier above. */
function build(shape: string, size: Size, style: Style, tier: number, objects: Objects, random: Random, prize?: string): Ship | undefined {
  const floor = floorOf(shape, size.tiles, random);
  if (!floor) return undefined;
  const machines = new Machines(floor, objects, random), order = Object.values(SIZES).indexOf(size);
  const addIn = (component: string, tier: number, ways: Ways) => machines.add(component, tier, ways).map((c) => objectOf(objects, c.id));
  // A few machines are of the tier below: ships are patched up.
  const addUsual = (component: string, ways: Ways) => addIn(component, tier > 1 && random.chance(generation.lowerTier) ? tier - 1 : tier, ways);
  // The prize is alone: never a pair.
  const add = (component: string, ways: Ways) =>
    component === prize && !count(prize) ? addIn(component, tier + 1, { ...ways, pair: undefined }) : addUsual(component, ways);
  const count = (component: string) => machines.placed.filter((c) => objectOf(objects, c.id).component === component).length;
  const between = ([least, most]: Range, times = 1) => Math.max(1, Math.round(random.between(least, most) * times));

  // The stern, the bow, then the edges: what has the fewest places goes first.
  for (let left = between(size.nozzles, style.speed); left > 0;) {
    // Always balanced: in the middle, or on both sides.
    const engines = left <= tier ? addIn("thruster_engine", Math.max(left, tier - 1), { axis: 2, pair: 0 })
      : addIn("thruster_engine", tier, { axis: random.pick([0, 2]), pair: 1 });
    if (!engines.length) break;
    left -= engines.reduce((sum, e) => sum + e.tier!, 0);
  }
  if (!count("thruster_engine") || !add("nerve_bridge", { axis: 2, side: 0 }).length) return undefined;

  const kinds = Object.keys(style.weapons), guns = Math.min(MAX_WEAPONS, Math.max(kinds.length, between(size.weapons, style.guns)));
  for (let armed = 0; armed < guns;) {
    // The weapon that is the furthest from its share.
    const next = kinds.reduce((a, b) => count(b) / style.weapons[b]! < count(a) / style.weapons[a]! ? b : a);
    const others = kinds.filter((k) => k !== next && !count(k)).length;
    const added = add(next, { axis: 0, side: -1.5, ...(guns - armed >= 2 + others && { pair: 1 }) });
    if (!added.length) {
      if (kinds.some((k) => !count(k))) return undefined;
      break;
    }
    armed += added.length;
  }

  // One of each: the reactor is never of a lower tier, since it feeds everything. Early, or the small ships would never have the room for them.
  if (!addIn("power_reactor", tier, { axis: .8, side: 0 }).length || !add("shield_generator", { axis: .4, side: 0 }).length) return undefined;
  // Without it, the crew would shoot blind.
  if (!lowerTiers(prize === "nerve_sensors" ? tier + 1 : tier).some((t) => addIn("nerve_sensors", t, { axis: .4, side: 0 }).length)) return undefined;
  if (!add("life_oxygen", { axis: 0, side: 0 }).length) return undefined;
  // Without it, nothing is kept: neither missiles, nor what is found.
  if (!add("nerve_storage", { axis: 0, side: 0 }).length) return undefined;

  // A few more machines. What is left is corridors.
  const systems = { ...style.systems };
  for (let left = between(size.systems); left > 0 && Object.keys(systems).length;) {
    const next = random.weighted(systems), most = MACHINES[next]!.most?.[order] ?? 1;
    const ways: Ways = { axis: .4, side: 0, ...(left >= 2 && count(next) + 2 <= most && { pair: .3 }) };
    const added = count(next) >= most ? [] : add(next, ways);
    if (added.length) left -= added.length;
    else delete systems[next];
  }

  const upgrades = roomsOf(floor, machines.placed, objects, tier, random);
  return { tiles: floor.map((position) => ({ position })), components: machines.placed, upgrades, hull: tier };
}
