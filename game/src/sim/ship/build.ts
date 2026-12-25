import { type Objects, objectOf } from "../objects";
import { type Edge, edgeKey, key, type Position, tilesOf } from "./grid";
import { type Problem, problems } from "./rules";
import { cellsOf, type PlacedComponent, type Ship, type Upgrade } from "./ship";

// Every change gives a new ship and leaves the old one as it is: undoing is keeping the old one.
// Nothing is refused here. newProblems() says if a change is allowed.

export const addTile = (ship: Ship, position: Position): Ship => ({ ...ship, tiles: [...ship.tiles, { position }] });

/** The ship with some of its tiles only. The walls and the doors of the others go with them. */
export function keepTiles(ship: Ship, stays: (tile: Position) => boolean): Ship {
  const gone = new Set(ship.tiles.filter((t) => !stays(t.position)).map((t) => key(...t.position)));
  return {
    ...ship, tiles: ship.tiles.filter((t) => stays(t.position)), upgrades: ship.upgrades.filter((u) => !tilesOf(u).some((t) => gone.has(key(...t)))),
  };
}
export const removeTile = (ship: Ship, [x, y]: Position): Ship => keepTiles(ship, ([a, b]) => a !== x || b !== y);

export const addComponent = (ship: Ship, component: PlacedComponent): Ship => ({ ...ship, components: [...ship.components, component] });
export const removeComponent = (ship: Ship, component: PlacedComponent): Ship =>
  ({ ...ship, components: ship.components.filter((c) => c !== component) });

/** Replaces what is on the same side. */
export const setUpgrade = (ship: Ship, upgrade: Upgrade): Ship =>
  ({ ...ship, upgrades: [...ship.upgrades.filter((u) => edgeKey(u) !== edgeKey(upgrade)), upgrade] });
export const removeUpgrade = (ship: Ship, upgrade: Upgrade): Ship => ({ ...ship, upgrades: ship.upgrades.filter((u) => u !== upgrade) });

/** A better hull, all around the ship. */
export const setHull = (ship: Ship, hull: number): Ship => ({ ...ship, hull });

export const hasTile = (ship: Ship, [x, y]: Position) => ship.tiles.some((t) => t.position[0] === x && t.position[1] === y);
/** A door in the hull: open, it empties the room of its air. */
export const isAirlock = (ship: Ship, { type, ...edge }: Upgrade) => type === "door" && !tilesOf(edge).every((t) => hasTile(ship, t));
export const upgradeAt = (ship: Ship, edge: Edge) => ship.upgrades.find((u) => edgeKey(u) === edgeKey(edge));
export const componentAt = (ship: Ship, objects: Objects, [x, y]: Position) =>
  ship.components.find((c) => cellsOf(objectOf(objects, c.id), c).some((cell) => cell.x === x && cell.y === y));

/** Problems made by a change. Those that were already there do not prevent it. */
export function newProblems(before: Ship, after: Ship, objects: Objects): Problem[] {
  const name = ({ rule, tile, component, upgrade }: Problem) =>
    [rule, key(...tile), component?.id, component?.position, upgrade && edgeKey(upgrade)].join();
  const known = new Set(problems(before, objects).map(name));
  return problems(after, objects).filter((p) => !known.has(name(p)));
}
