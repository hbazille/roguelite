import { Container, Graphics } from "pixi.js";
import type { GameObject, MachineState, Part } from "../../sim/objects";
import { closeCanvas, eachFrame, openCanvas } from "../../view/canvas";
import { INK } from "../../view/colors";
import { OnTiles, TILE } from "../../view/objects";
import { backdrop } from "./backdrop";

/** The selected object, as large as possible. */
export async function openPreview(host: HTMLElement, stateOf: (object: GameObject) => MachineState) {
  const app = await openCanvas(host);
  let item: OnTiles | undefined, places = new Container();

  eachFrame(app, (seconds) => {
    item?.view.update(stateOf(item.object), seconds);
    places.alpha = .8 + .2 * Math.cos(seconds * 6);
  });

  return {
    /** The images of the object must be loaded. */
    show(object: GameObject) {
      item?.destroy({ children: true });
      item = new OnTiles(object);
      places = new Container();
      item.view.body.addChild(places);
      const { width, height } = app.screen, room = object.tiles ? .6 * TILE : .2 * TILE; // for flames
      item.scale.set(Math.min(2, width / (item.area.width + room), height / (item.area.height + room)));
      item.center(width / 2, height / 2);
      app.renderer.background.color = backdrop(object);
      app.stage.addChild(item);
    },
    /** Show where a part is, even when it is not visible. */
    point(part?: Part) {
      for (const old of places.removeChildren()) old.destroy();
      if (!part || !item) return;
      const [w, h] = part.size, width = 3 / item.scale.x;
      for (const { x, y, rotation } of part.at) {
        const mark = new Graphics({ x, y, angle: rotation });
        // A stroke uses up its path, so the box is drawn twice: ink, then light.
        for (const [thickness, color] of [[2 * width, INK], [width, "#FFE94A"]] as const) {
          mark.roundRect(-w / 2, -h / 2, w, h, 2 * width).stroke({ width: thickness, color });
        }
        places.addChild(mark);
      }
    },
    close: () => closeCanvas(app),
  };
}
