import { type Objects, objectOf } from "../objects";
import { type Cell, cellsOf, key, type PlacedComponent, type Position, type Ship } from "./ship";

/** What is wrong, and where, so that an editor can show the tile and say why. */
export interface Problem {
  rule: string;
  component: PlacedComponent;
  tile: Position;
}

/** A tile taken by a component. */
interface Use {
  component: PlacedComponent;
  cell: Cell;
}

/** The ship, ready to be checked: prepared once for all the rules. */
interface Plan {
  floor: ReadonlySet<string>;
  uses: Use[];
}

/** The building rules of docs/tiles.md, section 2. Each one returns what breaks it. To add a rule, add an entry here. */
const RULES: Record<string, (plan: Plan) => Use[]> = {
  "on another component": ({ uses }) => {
    const taken = new Set<string>();
    return uses.filter(({ cell }) => {
      const tile = key(cell.x, cell.y), again = taken.has(tile);
      taken.add(tile);
      return again;
    });
  },
  "needs a tile": ({ floor, uses }) => uses.filter(({ cell }) => cell.type === "ship" && !floor.has(key(cell.x, cell.y))),
  "needs empty space": ({ floor, uses }) => uses.filter(({ cell }) => cell.type === "space" && floor.has(key(cell.x, cell.y))),
};

/** Everything that breaks the building rules. Empty when the ship is right. */
export function problems(ship: Ship, objects: Objects): Problem[] {
  const plan: Plan = {
    floor: new Set(ship.tiles.map((t) => key(...t.position))),
    uses: ship.components.flatMap((component) => cellsOf(objectOf(objects, component.id), component).map((cell) => ({ component, cell }))),
  };
  return Object.entries(RULES).flatMap(([rule, broken]) => broken(plan).map(({ component, cell }) => ({ rule, component, tile: [cell.x, cell.y] as Position })));
}
