import { Container, Graphics, Text } from "pixi.js";
import type { GameObject } from "../../sim/catalog";
import type { MachineState } from "../../sim/machine";
import { Camera } from "../../view/camera";
import { closeCanvas, openCanvas } from "../../view/canvas";
import { TILE } from "../../view/tiles";
import { backdrop, OnTiles } from "./onTiles";

// One cell: 4x3 tiles, the largest shape, some room around it, and a header. Shared objects are about one tile.
const LARGE = { width: 4.5 * TILE, height: 3.9 * TILE, header: 56, gap: 24, label: 200, text: 40 };
const SMALL = { width: 2 * TILE, height: 1.6 * TILE, header: 20, gap: 12, label: 200, text: 18 };

interface Cell {
  object: GameObject;
  item: OnTiles;
  x: number;
  y: number;
  /** Charges or items shown, out of the maximum. */
  count?: Text;
}

const write = (text: string, fontSize: number, fill = "#F6F0E2") => new Text({ text, style: { fontFamily: "Segoe UI, sans-serif", fontSize, fontWeight: "600", fill } });

/** Every version of a component, animated: one row per geometry, one column per tier. */
export async function openSheet(host: HTMLElement, stateOf: (object: GameObject) => MachineState, choose: (object: GameObject) => void) {
  const app = await openCanvas(host);
  const world = new Container(), cards = new Container(), frame = new Graphics();
  world.addChild(cards, frame);
  app.stage.addChild(world);

  let cells: Cell[] = [], size = LARGE, seconds = 0;
  const camera = new Camera(world, app.canvas, ({ x, y }) => {
    const cell = cells.find((c) => x >= c.x && x < c.x + size.width && y >= c.y && y < c.y + size.height);
    if (cell) choose(cell.object);
  }, "scroll");

  app.ticker.add(({ deltaMS }) => {
    seconds += deltaMS / 1000;
    for (const { object, item, count } of cells) {
      const state = stateOf(object);
      item.view.update(state, seconds);
      if (count) count.text = `${state.level} / ${object.levels}`;
    }
  });

  function draw(object: GameObject, x: number, y: number): Cell {
    // Cards stay behind every object: a flame can go beyond its cell.
    cards.addChildAt(new Graphics().roundRect(x, y, size.width, size.height, size.gap).fill(backdrop(object)), 0);
    const item = new OnTiles(object), pad = size.text / 2, color = object.tiles ? "#B9B2C9" : "#2A1A1F";
    item.center(x + size.width / 2, y + (size.height + size.header) / 2);
    cards.addChild(item);
    if (object.tier) {
      const tier = write(`T${object.tier}`, size.text, color);
      tier.position.set(x + pad, y + pad / 2);
      cards.addChild(tier);
    }
    if (!object.levels) return { object, item, x, y };
    const count = write("", size.text);
    count.anchor.set(1, 0);
    count.position.set(x + size.width - pad, y + pad / 2);
    cards.addChild(count);
    return { object, item, x, y, count };
  }

  return {
    /** The images of the objects must be loaded. */
    show(objects: GameObject[], selected: GameObject) {
      for (const child of cards.removeChildren()) child.destroy({ children: true });
      size = selected.component === "shared" ? SMALL : LARGE;
      const rows = [...new Set(objects.map((o) => o.geometry))], line = size.height + size.gap;
      cells = objects.map((o) => draw(o, size.label + ((o.tier ?? 1) - 1) * (size.width + size.gap), rows.indexOf(o.geometry) * line));
      rows.forEach((row, i) => {
        const label = write(row.replace(/^v(?=\d)/, "V").replaceAll("_", "\n"), size.text * 1.4);
        label.anchor.set(0, .5);
        label.position.set(0, i * line + size.height / 2);
        cards.addChild(label);
      });
      camera.show({ x: -2 * size.gap, y: -2 * size.gap, width: size.label + 4 * (size.width + size.gap) + 3 * size.gap, height: rows.length * line + 3 * size.gap });
      this.mark(selected);
    },
    /** Frame the selected object, and bring it into view. */
    mark(selected: GameObject) {
      const cell = cells.find((c) => c.object === selected);
      frame.clear();
      if (!cell) return;
      frame.roundRect(cell.x, cell.y, size.width, size.height, size.gap).stroke({ width: size.gap / 2, color: "#F5B92E" });
      camera.reveal({ x: cell.x - size.gap, y: cell.y - size.gap, width: size.width + 2 * size.gap, height: size.height + 2 * size.gap });
    },
    close() {
      camera.destroy();
      closeCanvas(app);
    },
  };
}
