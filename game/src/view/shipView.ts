import { Container, Sprite } from "pixi.js";
import { type GameObject, type Objects, objectOf } from "../sim/catalog";
import { type HullPiece, hullOf } from "../sim/hull";
import type { MachineState } from "../sim/machine";
import type { PlacedComponent, Position, Rotation, Ship, Side } from "../sim/ship";
import { loadImages, texture } from "./assets";
import { ObjectView } from "./objectView";
import { MARGIN, TILE } from "./tiles";

/** Middle of each side of a tile, in tiles, and how to turn what is placed there. */
const SIDES: Record<Side, { x: number; y: number; angle: number }> = {
  north: { x: .5, y: 0, angle: 0 },
  east: { x: 1, y: .5, angle: 90 },
  south: { x: .5, y: 1, angle: 0 },
  west: { x: 0, y: .5, angle: 90 },
};

/** Load what a ship needs, then draw it. */
export async function openShip(ship: Ship, objects: Objects) {
  const hull = hullOf(ship, objects);
  const ids = new Set(["floor", ...hull.map((p) => p.id), ...ship.components.map((c) => c.id), ...ship.upgrades.map(upgradeId), ...ship.tiles.flatMap((t) => t.states ?? [])]);
  await loadImages([...ids].map((id) => objectOf(objects, id)));
  return new ShipView(ship, hull, objects);
}

const upgradeId = ({ type, open, tier }: Ship["upgrades"][number]) => `${type}${open ? "_open" : ""}_t${tier}`;

/** A whole ship: floor, hull, components, walls and doors, damage, from bottom to top. One tile is 128 px. */
export class ShipView extends Container {
  private components: { component: PlacedComponent; object: GameObject; view: ObjectView }[] = [];
  private damage: ObjectView[] = [];

  constructor(ship: Ship, hull: HullPiece[], objects: Objects) {
    super();
    const centered = (id: string, x: number, y: number, angle: number) =>
      this.addChild(new Sprite({ texture: texture(objectOf(objects, id).image), anchor: .5, x: x * TILE, y: y * TILE, angle }));

    for (const { position: [x, y] } of ship.tiles) centered("floor", x + .5, y + .5, 0);
    for (const { id, x, y, turn } of hull) centered(id, x, y, turn * 90);
    for (const component of ship.components) {
      const object = objectOf(objects, component.id), view = new ObjectView(object);
      view.position.set(MARGIN);
      this.addChild(turned(view, object, component.position, component.rotation));
      this.components.push({ component, object, view });
    }
    for (const upgrade of ship.upgrades) {
      const { x, y, angle } = SIDES[upgrade.side], [left, top] = upgrade.position;
      centered(upgradeId(upgrade), left + x, top + y, angle);
    }
    for (const { position: [x, y], states = [] } of ship.tiles) for (const state of states) {
      const view = new ObjectView(objectOf(objects, state));
      view.position.set(x * TILE, y * TILE);
      this.addChild(view);
      this.damage.push(view);
    }
  }

  /** To call at each frame. `stateOf` says what each component is doing. */
  update(stateOf: (component: PlacedComponent, object: GameObject) => MachineState, seconds: number) {
    for (const { component, object, view } of this.components) view.update(stateOf(component, object), seconds);
    for (const view of this.damage) view.update({ active: true, level: 0 }, seconds);
  }
}

/** Turn an object around, and bring the top left corner of its rectangle back to its position. */
function turned(view: ObjectView, object: GameObject, [x, y]: Position, rotation: Rotation) {
  const [w, h] = object.size ?? [1, 1];
  const [dx, dy] = { 0: [0, 0], 90: [h, 0], 180: [w, h], 270: [0, w] }[rotation] as Position;
  const place = new Container({ x: (x + dx) * TILE, y: (y + dy) * TILE, angle: rotation });
  place.addChild(view);
  return place;
}
