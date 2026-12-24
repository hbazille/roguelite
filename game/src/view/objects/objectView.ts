import { Container, Sprite, type Texture } from "pixi.js";
import { type GameObject, isOn, isVisible, type MachineState, type Part, type Place, pose, REST } from "../../sim/objects";
import { frames, texture } from "./images";
import { MARGIN } from "./tiles";

interface Piece {
  part: Part;
  place: Place;
  sprite: Sprite;
  drawings: Texture[];
}

/** Any object of the game, put together from its JSON: its image, then its parts. Its images must be loaded.
 * Its origin is the top left corner of its first tile; for an object without tiles, of its image. */
export class ObjectView extends Container {
  /** In pixels of the image, as the places of the parts in the catalog. */
  readonly body = new Container();
  private pieces: Piece[] = [];

  constructor(object: GameObject) {
    super();
    if (object.size) this.body.position.set(MARGIN);
    this.addChild(this.body);
    this.body.addChild(new Sprite(texture(object.image)));
    for (const part of object.parts ?? []) for (const place of part.at) {
      // The holder gives the place of the part, the sprite moves inside it.
      const holder = new Container({ x: place.x, y: place.y, angle: place.rotation });
      const drawings = frames(part), sprite = new Sprite(drawings[0]);
      sprite.anchor.set(.5);
      if (part.animation?.type === "flicker") {
        sprite.anchor.y = 0;
        holder.pivot.y = part.size[1] / 2;
      }
      holder.addChild(sprite);
      this.body.addChild(holder);
      this.pieces.push({ part, place, sprite, drawings });
    }
  }

  /** Gives a color to every part of a kind, drawn in white for that. */
  paint(kind: string, color: string) {
    for (const { part, sprite } of this.pieces) if (part.kind === kind) sprite.tint = color;
  }

  /** To call at each frame. */
  update(state: MachineState, seconds: number) {
    for (const { part, place, sprite, drawings } of this.pieces) {
      sprite.visible = isVisible(part, place, state);
      if (!sprite.visible) continue;
      const { animation } = part;
      const now = animation && isOn(animation.trigger, state) ? pose(animation, seconds, place.phase) : REST;
      sprite.angle = now.turn;
      sprite.alpha = now.alpha;
      sprite.scale.set(now.scaleX, now.scaleY);
      sprite.y = -now.up;
      sprite.texture = drawings[now.frame]!;
    }
  }
}
