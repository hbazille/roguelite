import { Container, Graphics, Sprite } from "pixi.js";
import type { GameObject } from "../../sim/objects";
import { DEEP, LINE } from "../colors";
import { texture } from "./images";
import { ObjectView } from "./objectView";
import { TILE } from "./tiles";

/** An object on the tiles it takes: floor in the ship, night in space. */
export class OnTiles extends Container {
  readonly view: ObjectView;
  /** Of its rectangle of tiles, or of its image without tiles. In pixels. */
  readonly area: { width: number; height: number };

  constructor(readonly object: GameObject) {
    super();
    const { size, tiles = [], overlay } = object, { width, height } = texture(object.image);
    this.view = new ObjectView(object);
    this.area = size ? { width: size[0] * TILE, height: size[1] * TILE } : { width, height };
    for (const tile of tiles) {
      const x = tile.x * TILE, y = tile.y * TILE;
      this.addChild(tile.type === "ship" ? new Sprite({ texture: texture("floor.png"), x, y })
        : new Graphics().rect(x, y, TILE, TILE).fill(DEEP).stroke({ width: 2, color: LINE, alignment: 1 }));
    }
    if (overlay) this.addChild(new Sprite(texture("floor.png")));
    this.addChild(this.view);
  }

  /** Put its middle at a point. */
  center(x: number, y: number) {
    this.position.set(x - this.area.width / 2 * this.scale.x, y - this.area.height / 2 * this.scale.y);
  }
}
