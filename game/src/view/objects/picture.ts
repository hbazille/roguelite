import { type Application, Rectangle } from "pixi.js";
import { type GameObject, isStorage, stateIn } from "../../sim/objects";
import { OnTiles } from "./onTiles";
import { TILE } from "./tiles";

/** A still picture of an object on its tiles, made by a canvas that is open. `scale`: pixels for a tile. Its images must be loaded. */
export function pictureOf(app: Application, object: GameObject, scale: number): HTMLCanvasElement {
  const item = new OnTiles(object);
  item.view.update(stateIn("running", isStorage(object) ? 0 : object.levels ?? 0), 0);
  const frame = new Rectangle(0, 0, item.area.width, item.area.height), resolution = scale / TILE * devicePixelRatio;
  const picture = app.renderer.extract.canvas({ target: item, frame, resolution }) as HTMLCanvasElement;
  item.destroy({ children: true });
  picture.style.width = `${item.area.width / TILE * scale}px`;
  return picture;
}
