import { objectOf, type Objects } from "../../sim/objects";
import {
  componentAt, type Edge, edgeNear, hasTile, type PlacedComponent, type Point, type Position, type Problem, removeComponent, removeTile, removeUpgrade,
  type Rotation, type Ship, sizeOf, tileUnder, type Upgrade, upgradeAt,
} from "../../sim/ship";

/** What the player points at on a ship, or selects. */
export type Target = { component: PlacedComponent } | { upgrade: Upgrade } | { tile: Position };

/** What a click would do here. The same object is drawn under the cursor, then applied: what you see is what you get. */
export interface Intent {
  /** What is added, removed or pointed at. */
  target: Target;
  /** The ship after the click. Nothing changes without it. */
  next?: Ship;
  problems: Problem[];
}

/** Keeps a drag on one line of walls, or on one kind of thing to erase. */
export interface Lock { edge?: Edge; kind?: string }

/** What is at a point: a wall or a door first, then a component, then the floor. */
export function targetAt(ship: Ship, objects: Objects, point: Point): Target | undefined {
  const tile = tileUnder(point), edge = edgeNear(point), upgrade = edge && upgradeAt(ship, edge);
  if (upgrade) return { upgrade };
  const component = componentAt(ship, objects, tile);
  if (component) return { component };
  return hasTile(ship, tile) ? { tile } : undefined;
}

/** The ship once something is taken away. */
export function without(ship: Ship, target: Target): Ship {
  if ("component" in target) return removeComponent(ship, target.component);
  return "upgrade" in target ? removeUpgrade(ship, target.upgrade) : removeTile(ship, target.tile);
}

/** The same component with another rotation, around its middle. */
export function turnedTo({ id, rotation, position: [x, y] }: PlacedComponent, objects: Objects, to: Rotation): PlacedComponent {
  const object = objectOf(objects, id), [w, h] = sizeOf(object, rotation), [a, b] = sizeOf(object, to);
  return { id, rotation: to, position: [x + Math.floor((w - a) / 2), y + Math.floor((h - b) / 2)] };
}
