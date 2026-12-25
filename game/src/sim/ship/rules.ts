import building from "../../data/building.json";
import { type GameObject, idOf, isBridge, isReactor, type Objects, objectOf } from "../objects";
import { edgeKey, groupsOf, key, largestOf, type Position, tilesOf, turnedBy } from "./grid";
import { type Cell, cellsOf, type PlacedComponent, type Ship, type Upgrade } from "./ship";
import { specOf } from "./spec";
import { type Text, translate } from "../../text";

/** The largest ship: everything stands on this board, guns and nozzles too. In tiles, from 0, 0. */
export const BOARD = building.board as [width: number, height: number];
/** A ship never carries more weapons than this. */
export const MAX_WEAPONS = building.maxWeapons;
export const isOnBoard = ([x, y]: Position) => x >= 0 && y >= 0 && x < BOARD[0] && y < BOARD[1];

/** What is wrong, and where, so that an editor can show the tile and say why. */
export interface Problem {
  /** The reason, ready to be read. */
  rule: string;
  tile: Position;
  component?: PlacedComponent;
  upgrade?: Upgrade;
}
type Broken = Omit<Problem, "rule">;

/** A tile taken by a component. */
interface Use {
  component: PlacedComponent;
  object: GameObject;
  cell: Cell;
}

/** The ship, ready to be checked: prepared once for all the rules. */
interface Plan {
  ship: Ship;
  floor: ReadonlySet<string>;
  uses: Use[];
  /** First component on each tile. */
  taken: ReadonlyMap<string, PlacedComponent>;
}

const at = ({ component, cell }: Use): Broken => ({ component, tile: [cell.x, cell.y] });

/** The building rules of docs/tiles.md, section 2. Each one returns what breaks it. To add a rule, add an entry here. */
const RULES: Partial<Record<Text, (plan: Plan) => Broken[]>> = {
  "Outside the yard": ({ ship, uses }) =>
    [...ship.tiles.map((t) => ({ tile: t.position })), ...uses.map(at)].filter(({ tile }) => !isOnBoard(tile)),

  "Not attached to the ship": ({ ship }) => {
    const tiles = ship.tiles.map((t) => t.position), main = new Set(largestOf(groupsOf(tiles)).map((t) => key(...t)));
    return tiles.filter((t) => !main.has(key(...t))).map((tile) => ({ tile }));
  },

  "On another machine": ({ uses, taken }) => uses.filter(({ component, cell }) => taken.get(key(cell.x, cell.y)) !== component).map(at),

  "Needs floor under it": ({ floor, uses }) => uses.filter(({ cell }) => cell.type === "ship" && !floor.has(key(cell.x, cell.y))).map(at),

  "Needs empty space": ({ ship, floor, uses, taken }) => [
    ...uses.filter(({ cell }) => cell.type === "space" && floor.has(key(cell.x, cell.y))).map(at),
    // A door in the hull opens on nothing: neither a gun nor a nozzle.
    ...ship.upgrades.flatMap((upgrade) => {
      const outside = tilesOf(upgrade).filter((t) => !floor.has(key(...t)) && taken.has(key(...t)));
      return outside.length === 1 ? [{ upgrade, tile: outside[0]! }] : [];
    }),
  ],

  "Engines always face the stern": ({ uses }) => uses.filter(({ component, object }) => object.family === "thruster" && component.rotation !== 0).map(at),

  // Proposal, not decided yet: only the first tile must stay free.
  "Blocks a gun or a nozzle": ({ floor, uses, taken }) => uses.flatMap(({ component, object, cell }) => {
    const ahead = { weapon: -1, thruster: 1 }[object.family];
    if (!ahead || cell.type !== "space") return [];
    const [dx, dy] = turnedBy([0, ahead], component.rotation), tile: Position = [cell.x + dx, cell.y + dy];
    return floor.has(key(...tile)) || taken.has(key(...tile)) ? [{ component, tile }] : [];
  }),

  "Only one bridge on a ship": (plan) => othersOf(plan, isBridge),
  "Only one reactor on a ship": (plan) => othersOf(plan, isReactor),

  "No more than {count} weapons": ({ uses }) => {
    const guns = new Map(uses.filter(({ object }) => object.family === "weapon").map((use) => [use.component, use]));
    return [...guns.values()].slice(MAX_WEAPONS).map(at);
  },

  // Around the ship, the hull is already a wall.
  "A wall needs a tile on both sides": ({ ship, floor }) => ship.upgrades
    .filter((u) => u.type === "wall" && !tilesOf(u).every((t) => floor.has(key(...t)))).map((upgrade) => ({ upgrade, tile: upgrade.position })),

  "A door needs a tile beside it": ({ ship, floor }) => ship.upgrades
    .filter((u) => u.type === "door" && !tilesOf(u).some((t) => floor.has(key(...t)))).map((upgrade) => ({ upgrade, tile: upgrade.position })),

  "Inside a machine": ({ ship, taken }) => ship.upgrades.flatMap((upgrade) => {
    const [a, b] = tilesOf(upgrade).map((t) => taken.get(key(...t)));
    return a && a === b ? [{ upgrade, tile: upgrade.position }] : [];
  }),

  "One wall or door on each side": ({ ship }) => {
    const used = new Set<string>();
    return ship.upgrades.filter((u) => used.has(edgeKey(u)) || !used.add(edgeKey(u))).map((upgrade) => ({ upgrade, tile: upgrade.position }));
  },
};

/** All the components of a kind but the first one. */
function othersOf({ uses }: Plan, isIt: (object: GameObject) => boolean): Broken[] {
  const [first, ...others] = uses.filter(({ object }) => isIt(object));
  return others.filter(({ component }) => component !== first!.component).map(at);
}

/** A ship never has two of them. */
export const isUnique = (object: GameObject) => isBridge(object) || isReactor(object);

/** Everything that breaks the building rules. Empty when the ship is right. */
export function problems(ship: Ship, objects: Objects): Problem[] {
  const uses = ship.components.flatMap((component): Use[] => {
    const object = objectOf(objects, component.id);
    return cellsOf(object, component).map((cell) => ({ component, object, cell }));
  });
  const taken = new Map<string, PlacedComponent>();
  for (const { component, cell } of uses) if (!taken.has(key(cell.x, cell.y))) taken.set(key(cell.x, cell.y), component);
  const plan: Plan = { ship, floor: new Set(ship.tiles.map((t) => key(...t.position))), uses, taken };
  return Object.entries(RULES).flatMap(([rule, check]) => check(plan).map((broken) => ({ rule: translate(rule, { count: MAX_WEAPONS }), ...broken })));
}

/** Tiles that its engines can carry: a ship with more tiles cannot jump. */
export const carriedBy = (ship: Ship, objects: Objects) =>
  ship.components.reduce((sum, c) => sum + (specOf(objectOf(objects, c.id)).carries ?? 0), 0);

/** The machines a ship needs to fly, and if it has them. It can be built without them. */
export function needed(ship: Ship, objects: Objects): { component: string; name: string; found: boolean }[] {
  const found = new Set(ship.components.map((c) => objectOf(objects, c.id).component));
  return building.needed.map((component) => ({ component, name: objectOf(objects, idOf(`${component}_v1`, 1)).name, found: found.has(component) }));
}
