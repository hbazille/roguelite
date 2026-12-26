import { Container, Sprite } from "pixi.js";
import { type GameObject, idOf, type MachineState, type Objects, objectOf, stateIn } from "../../sim/objects";
import {
  cellsOf, edgeKey, type HullPiece, hullOf, type PlacedComponent, type Point, type Position, type Post, postsOf, type Rotation, type Ship, shieldLevel,
  type Side, type Upgrade,
} from "../../sim/ship";
import { loadImages, ObjectView, texture, TILE } from "../objects";
import { ShieldBubble } from "./bubble";
import { outlineOf } from "./envelope";

/** Middle of each side of a tile, in tiles, and how to turn what is placed there. */
export const MIDDLES: Record<Side, { x: number; y: number; angle: number }> = {
  north: { x: .5, y: 0, angle: 0 },
  east: { x: 1, y: .5, angle: 90 },
  south: { x: .5, y: 1, angle: 0 },
  west: { x: 0, y: .5, angle: 90 },
};

/** Load what a ship needs, then draw it. `holes`: where it lost tiles. */
export async function openShip(ship: Ship, objects: Objects, holes: Position[] = []) {
  const hull = hullOf(ship, objects, holes);
  // Each door is there open and closed: it moves without any wait.
  const ids = new Set([
    "floor", ...ship.tiles.flatMap((t) => t.states ?? []), ...[...hull, ...ship.components].map((o) => o.id),
    ...ship.upgrades.flatMap((u) => u.type === "door" ? [true, false].map((open) => upgradeId({ ...u, open })) : upgradeId(u)), ...postsOf(ship).map(postId),
  ]);
  await loadImages([...ids].map((id) => objectOf(objects, id)));
  return new ShipView(ship, hull, objects);
}

/** The image of a wall or a door. */
const upgradeId = ({ type, open, tier }: Upgrade) => idOf(open ? `${type}_open` : type, tier);

const postId = ({ tier }: Post) => idOf("wall_post", tier);

/** A whole ship: floor, hull, components, walls and doors, damage, shield, from bottom to top. One tile is 128 px. */
export class ShipView extends Container {
  private components: { component: PlacedComponent; object: GameObject; view: ObjectView }[] = [];
  readonly floor = new Container();
  readonly machines = new Container();
  /** Walls, doors and their pillars. */
  readonly walls = new Container();
  /** By edgeKey(). */
  private doors = new Map<string, { upgrade: Upgrade; view: Sprite }>();
  private damage: ObjectView[] = [];
  private shield: ShieldBubble;

  constructor(ship: Ship, hull: HullPiece[], private readonly objects: Objects) {
    super();
    const centered = (id: string, x: number, y: number, angle: number, flip = false) => {
      const sprite = this.addChild(centeredSprite(objectOf(objects, id), x, y, angle));
      if (flip) sprite.scale.x = -1;
    };

    this.addChild(this.floor);
    for (const { position: [x, y] } of ship.tiles) this.floor.addChild(centeredSprite(objectOf(objects, "floor"), x + .5, y + .5, 0));
    for (const { id, x, y, turn, flip } of hull) centered(id, x, y, turn * 90, flip);
    this.addChild(this.machines);
    for (const component of ship.components) {
      const object = objectOf(objects, component.id), view = new ObjectView(object);
      this.machines.addChild(turned(view, object, component.position, component.rotation));
      this.components.push({ component, object, view });
    }
    this.addChild(this.walls);
    for (const upgrade of ship.upgrades) {
      const view = this.walls.addChild(upgradeSprite(upgrade, objects));
      if (upgrade.type === "door") this.doors.set(edgeKey(upgrade), { upgrade, view });
    }
    for (const post of postsOf(ship)) this.walls.addChild(centeredSprite(objectOf(objects, postId(post)), ...post.position, 0));
    for (const { position: [x, y], states = [] } of ship.tiles) for (const state of states) {
      const view = new ObjectView(objectOf(objects, state));
      view.position.set(x * TILE, y * TILE);
      this.addChild(view);
      this.damage.push(view);
    }
    const cells = this.components.flatMap(({ component, object }) => cellsOf(object, component));
    this.shield = new ShieldBubble(outlineOf([...ship.tiles.map(({ position: [x, y] }) => ({ x, y })), ...cells], hull));
    this.addChild(this.shield);
  }

  /** The place of the ship with its shield around it, even when it is off, in pixels. */
  get area() { return this.shield.area; }

  /** Where a shot that flies `toward` a side of this tile meets the shield, in tiles. */
  shieldAt = (position: Position, toward: Side) => this.shield.meets(position, toward);

  /** Colors the components: white leaves them as they are. */
  tintBy(colorOf: (component: PlacedComponent) => string) {
    for (const { component, view } of this.components) view.tint = colorOf(component);
  }

  /** Opens and closes its doors. `isOpen`: by edgeKey(). */
  turnDoors(isOpen: (name: string) => boolean) {
    for (const [name, { upgrade, view }] of this.doors) view.texture = texture(objectOf(this.objects, upgradeId({ ...upgrade, open: isOpen(name) })).image);
  }

  /** Ions hit the shield at a point, in tiles. */
  shockShield = (at: Point, seconds: number) => this.shield.shock(at, seconds);

  /** To call at each frame. `stateOf` says what each component is doing. `shield`: its levels, and those that ions turned off, during a battle. */
  update(stateOf: (component: PlacedComponent, object: GameObject) => MachineState, seconds: number, shield?: { level: number; off: number }) {
    const machines = this.components.map(({ component, object, view }) => {
      const state = stateOf(component, object);
      view.update(state, seconds);
      return { object, state };
    });
    this.shield.update(shield ?? { level: shieldLevel(machines), off: 0 }, seconds);
    for (const view of this.damage) view.update(stateIn("action", 0), seconds);
  }
}

/** An image with its middle at a point, in tiles. */
const centeredSprite = (object: GameObject, x: number, y: number, angle: number) =>
  new Sprite({ texture: texture(object.image), anchor: .5, x: x * TILE, y: y * TILE, angle });

/** A wall or a door, at its place on the ship. Its image must be loaded. */
export function upgradeSprite(upgrade: Upgrade, objects: Objects) {
  const { x, y, angle } = MIDDLES[upgrade.side], [left, top] = upgrade.position;
  return centeredSprite(objectOf(objects, upgradeId(upgrade)), left + x, top + y, angle);
}

/** Put an object on the grid of a ship: turned, with the top left corner of its rectangle at its position. */
export function turned(view: ObjectView, object: GameObject, [x, y]: Position, rotation: Rotation) {
  const [w, h] = object.size ?? [1, 1];
  const [dx, dy] = { 0: [0, 0], 90: [h, 0], 180: [w, h], 270: [0, w] }[rotation] as Position;
  const place = new Container({ x: (x + dx) * TILE, y: (y + dy) * TILE, angle: rotation });
  place.addChild(view);
  return place;
}
