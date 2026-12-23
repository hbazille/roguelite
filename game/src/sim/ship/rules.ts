import building from "../../data/building.json";
import { type GameObject, type Objects, objectOf } from "../objects";
import { type Cell, cellsOf, edgeKey, key, type PlacedComponent, type Position, type Rotation, type Ship, tilesOf, type Upgrade } from "./ship";

/** The largest ship: everything stands on this board, guns and nozzles too. In tiles, from 0, 0. */
export const BOARD = building.board as [width: number, height: number];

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
const inside = ([x, y]: Position) => x >= 0 && y >= 0 && x < BOARD[0] && y < BOARD[1];

/** The building rules of docs/tiles.md, section 2. Each one returns what breaks it. To add a rule, add an entry here. */
const RULES: Record<string, (plan: Plan) => Broken[]> = {
  "Outside the yard": ({ ship, uses }) => [...ship.tiles.map((t) => ({ tile: t.position })), ...uses.map(at)].filter(({ tile }) => !inside(tile)),

  "Not attached to the ship": ({ ship, floor }) => {
    const main = largestGroup(ship, floor);
    return ship.tiles.filter((t) => !main.has(key(...t.position))).map((t) => ({ tile: t.position }));
  },

  "On another machine": ({ uses, taken }) => uses.filter(({ component, cell }) => taken.get(key(cell.x, cell.y)) !== component).map(at),

  "Needs floor under it": ({ floor, uses }) => uses.filter(({ cell }) => cell.type === "ship" && !floor.has(key(cell.x, cell.y))).map(at),

  "Needs empty space": ({ floor, uses }) => uses.filter(({ cell }) => cell.type === "space" && floor.has(key(cell.x, cell.y))).map(at),

  "Must be fixed on the outside of the hull": ({ floor, uses }) => uses.filter(({ component, object, cell }) => {
    const [dx, dy] = turn([0, 1], component.rotation);
    return object.family === "hull" && !floor.has(key(cell.x + dx, cell.y + dy));
  }).map(at),

  "Engines always face the stern": ({ uses }) => uses.filter(({ component, object }) => object.family === "thruster" && component.rotation !== 0).map(at),

  // Proposal, not decided yet: only the first tile must stay free.
  "Blocks a gun or a nozzle": ({ floor, uses, taken }) => uses.flatMap(({ component, object, cell }) => {
    const ahead = { weapon: -1, thruster: 1 }[object.family];
    if (!ahead || cell.type !== "space") return [];
    const [dx, dy] = turn([0, ahead], component.rotation), tile: Position = [cell.x + dx, cell.y + dy];
    return floor.has(key(...tile)) || taken.has(key(...tile)) ? [{ component, tile }] : [];
  }),

  "Only one bridge on a ship": ({ uses }) => {
    const bridges = uses.filter(({ object }) => object.component === "nerve_bridge");
    return bridges.filter(({ component }) => component !== bridges[0]!.component).map(at);
  },

  "Needs a tile on both sides": ({ ship, floor }) => ship.upgrades.flatMap((upgrade) => {
    const [a, b] = tilesOf(upgrade);
    return floor.has(key(...a)) && floor.has(key(...b)) ? [] : [{ upgrade, tile: upgrade.position }];
  }),

  "Inside a machine": ({ ship, taken }) => ship.upgrades.flatMap((upgrade) => {
    const [a, b] = tilesOf(upgrade).map((t) => taken.get(key(...t)));
    return a && a === b ? [{ upgrade, tile: upgrade.position }] : [];
  }),

  "One wall or door on each side": ({ ship }) => {
    const used = new Set<string>();
    return ship.upgrades.filter((u) => used.has(edgeKey(u)) || !used.add(edgeKey(u))).map((upgrade) => ({ upgrade, tile: upgrade.position }));
  },
};

function turn([x, y]: Position, rotation: Rotation): Position {
  return { 0: [x, y], 90: [-y, x], 180: [-x, -y], 270: [y, -x] }[rotation] as Position;
}

/** Tiles that hold together by their sides. */
function largestGroup(ship: Ship, floor: ReadonlySet<string>) {
  const seen = new Set<string>();
  let largest = new Set<string>();
  for (const { position } of ship.tiles) {
    if (seen.has(key(...position))) continue;
    const group = new Set<string>(), todo = [position];
    while (todo.length) {
      const [x, y] = todo.pop()!, tile = key(x, y);
      if (seen.has(tile) || !floor.has(tile)) continue;
      seen.add(tile);
      group.add(tile);
      todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    if (group.size > largest.size) largest = group;
  }
  return largest;
}

/** Everything that breaks the building rules. Empty when the ship is right. */
export function problems(ship: Ship, objects: Objects): Problem[] {
  const uses = ship.components.flatMap((component): Use[] => {
    const object = objectOf(objects, component.id);
    return cellsOf(object, component).map((cell) => ({ component, object, cell }));
  });
  const taken = new Map<string, PlacedComponent>();
  for (const { component, cell } of uses) if (!taken.has(key(cell.x, cell.y))) taken.set(key(cell.x, cell.y), component);
  const plan: Plan = { ship, floor: new Set(ship.tiles.map((t) => key(...t.position))), uses, taken };
  return Object.entries(RULES).flatMap(([rule, check]) => check(plan).map((broken) => ({ rule, ...broken })));
}

/** The machines a ship needs to fly, and if it has them. It can be built without them. */
export function needed(ship: Ship, objects: Objects): { component: string; name: string; found: boolean }[] {
  const found = new Set(ship.components.map((c) => objectOf(objects, c.id).component));
  return building.needed.map((component) => ({ component, name: objectOf(objects, `${component}_v1_t1`).name, found: found.has(component) }));
}
