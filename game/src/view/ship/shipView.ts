import { Container, Sprite } from "pixi.js";
import { type GameObject, type MachineState, type Objects, objectOf } from "../../sim/objects";
import { cellsOf, type HullPiece, hullOf, type PlacedComponent, type Position, postsOf, type Rotation, type Ship, shieldLevel, type Side } from "../../sim/ship";
import { loadImages, ObjectView, texture, TILE } from "../objects";
import { ShieldBubble } from "./bubble";

/** Middle of each side of a tile, in tiles, and how to turn what is placed there. */
export const SIDES: Record<Side, { x: number; y: number; angle: number }> = {
  north: { x: .5, y: 0, angle: 0 },
  east: { x: 1, y: .5, angle: 90 },
  south: { x: .5, y: 1, angle: 0 },
  west: { x: 0, y: .5, angle: 90 },
};

/** Load what a ship needs, then draw it. */
export async function openShip(ship: Ship, objects: Objects) {
  const hull = hullOf(ship, objects);
  const ids = new Set(["floor", ...hull.map((p) => p.id), ...ship.components.map((c) => c.id), ...ship.upgrades.map(upgradeId), ...postsOf(ship).map(postId), ...ship.tiles.flatMap((t) => t.states ?? [])]);
  await loadImages([...ids].map((id) => objectOf(objects, id)));
  return new ShipView(ship, hull, objects);
}

/** The image of a wall or a door. */
export const upgradeId = ({ type, open, tier }: Ship["upgrades"][number]) => `${type}${open ? "_open" : ""}_t${tier}`;

const postId = ({ tier }: { tier: number }) => `wall_post_t${tier}`;

/** A whole ship: floor, hull, components, walls and doors, damage, shield, from bottom to top. One tile is 128 px. */
export class ShipView extends Container {
  private components: { component: PlacedComponent; object: GameObject; view: ObjectView }[] = [];
  private damage: ObjectView[] = [];
  private shield: ShieldBubble;

  constructor(ship: Ship, hull: HullPiece[], objects: Objects) {
    super();
    const centered = (id: string, x: number, y: number, angle: number, flip = false) =>
      this.addChild(new Sprite({ texture: texture(objectOf(objects, id).image), anchor: .5, x: x * TILE, y: y * TILE, angle, scale: { x: flip ? -1 : 1, y: 1 } }));

    for (const { position: [x, y] } of ship.tiles) centered("floor", x + .5, y + .5, 0);
    for (const { id, x, y, turn, flip } of hull) centered(id, x, y, turn * 90, flip);
    for (const component of ship.components) {
      const object = objectOf(objects, component.id), view = new ObjectView(object);
      this.addChild(turned(view, object, component.position, component.rotation));
      this.components.push({ component, object, view });
    }
    for (const upgrade of ship.upgrades) {
      const { x, y, angle } = SIDES[upgrade.side], [left, top] = upgrade.position;
      centered(upgradeId(upgrade), left + x, top + y, angle);
    }
    for (const post of postsOf(ship)) centered(postId(post), ...post.position, 0);
    for (const { position: [x, y], states = [] } of ship.tiles) for (const state of states) {
      const view = new ObjectView(objectOf(objects, state));
      view.position.set(x * TILE, y * TILE);
      this.addChild(view);
      this.damage.push(view);
    }
    this.shield = new ShieldBubble([
      ...ship.tiles.map(({ position: [x, y] }) => ({ x, y })),
      ...this.components.flatMap(({ component, object }) => cellsOf(object, component)),
    ]);
    this.addChild(this.shield);
  }

  /** To call at each frame. `stateOf` says what each component is doing. */
  update(stateOf: (component: PlacedComponent, object: GameObject) => MachineState, seconds: number) {
    const machines = this.components.map(({ component, object, view }) => {
      const state = stateOf(component, object);
      view.update(state, seconds);
      return { object, state };
    });
    this.shield.update(shieldLevel(machines), seconds);
    for (const view of this.damage) view.update({ powered: true, active: true, level: 0 }, seconds);
  }
}

/** Put an object on the grid of a ship: turned, with the top left corner of its rectangle at its position. */
export function turned(view: ObjectView, object: GameObject, [x, y]: Position, rotation: Rotation) {
  const [w, h] = object.size ?? [1, 1];
  const [dx, dy] = { 0: [0, 0], 90: [h, 0], 180: [w, h], 270: [0, w] }[rotation] as Position;
  const place = new Container({ x: (x + dx) * TILE, y: (y + dy) * TILE, angle: rotation });
  place.addChild(view);
  return place;
}
