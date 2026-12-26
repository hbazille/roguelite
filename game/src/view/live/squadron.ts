import { Container, Sprite } from "pixi.js";
import { idOf, objectOf } from "../../sim/objects";
import { dronesOf, type LiveShip } from "../../sim/live";
import type { Point } from "../../sim/ship";
import { texture, TILE } from "../objects";

/** Every drone. To load before. */
export const droneImages = [1, 2, 3, 4].map((tier) => idOf("drone", tier));

/** The drones that guard a ship, in circles around it. Those that just shot are pale until they are ready. */
export class Squadron extends Container {
  private readonly center: Point;
  private readonly rx: number;
  private readonly ry: number;

  constructor(private readonly live: LiveShip) {
    super();
    const xs = live.ship.tiles.map((t) => t.position[0]), ys = live.ship.tiles.map((t) => t.position[1]);
    const left = Math.min(...xs), right = Math.max(...xs) + 1, top = Math.min(...ys), bottom = Math.max(...ys) + 1;
    this.center = { x: (left + right) / 2 * TILE, y: (top + bottom) / 2 * TILE };
    this.rx = ((right - left) / 2 + 1.6) * TILE;
    this.ry = ((bottom - top) / 2 + 1.6) * TILE;
  }

  /** Where a drone is, by its number, in pixels. */
  at(index: number): Point {
    const { x, y } = this.children[index] ?? this.center;
    return { x, y };
  }

  update(seconds: number) {
    const { ready, all } = dronesOf(this.live);
    while (this.children.length > all) this.children.at(-1)!.destroy();
    while (this.children.length < all) {
      const tier = Math.max(...this.live.machines.filter((m) => m.spec.guard).map((m) => m.object.tier ?? 1));
      this.addChild(new Sprite({ texture: texture(objectOf(this.live.objects, idOf("drone", tier)).image), anchor: .5 }));
    }
    this.children.forEach((drone, i) => {
      const angle = seconds * .233 + i / all * 2 * Math.PI;
      drone.position.set(this.center.x + Math.cos(angle) * this.rx, this.center.y + Math.sin(angle) * this.ry);
      drone.rotation = angle + Math.PI;
      drone.alpha = i < ready ? 1 : .4;
    });
  }
}
