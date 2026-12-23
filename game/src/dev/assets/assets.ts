import { Container, Graphics, Sprite, Text } from "pixi.js";
import type { Screen } from "../../router";
import { type GameObject, objectOf } from "../../sim/catalog";
import { effectOf } from "../../sim/effect";
import type { MachineState } from "../../sim/machine";
import { choice, el } from "../../ui";
import { loadCatalog, loadImages, texture } from "../../view/assets";
import { Camera } from "../../view/camera";
import { closeCanvas, openCanvas } from "../../view/canvas";
import { ObjectView } from "../../view/objectView";
import { MARGIN, TILE } from "../../view/tiles";

// One cell of the sheet: 4x3 tiles, the largest shape, and some room around it. Shared objects are about one tile.
const LARGE = { width: 4.5 * TILE, height: 3.5 * TILE, gap: 24, label: 300 };
const SMALL = { width: 2 * TILE, height: 1.5 * TILE, gap: 12, label: 220 };

interface Cell {
  object: GameObject;
  view: ObjectView;
  x: number;
  y: number;
}

/** Every version of a component on one sheet: one row per geometry, one column per tier. */
export const assets: Screen = async (root, path) => {
  const catalog = await loadCatalog(), objects = [...catalog.objects.values()];
  const floor = objectOf(catalog.objects, "floor");

  let selected = catalog.objects.get(path) ?? objects[0]!;
  let active = true;
  let level = Infinity;
  let cells: Cell[] = [];
  let size = LARGE;
  let sheet = 0;

  const menu = el("nav", { className: "menu" }), stage = el("main", { className: "stage" }), detail = el("aside", { className: "detail" });
  root.append(el("div", { className: "assets" }, menu, stage, detail));

  const app = await openCanvas(stage);
  const world = new Container(), cards = new Container(), frame = new Graphics();
  world.addChild(cards, frame);
  app.stage.addChild(world);

  const camera = new Camera(world, app.canvas, ({ x, y }) => {
    const cell = cells.find((c) => x >= c.x && x < c.x + size.width && y >= c.y && y < c.y + size.height);
    if (cell) select(cell.object);
  });
  const stateOf = (o: GameObject): MachineState => ({ active, level: Math.min(level, o.levels ?? 0) });

  let seconds = 0;
  app.ticker.add(({ deltaMS }) => {
    seconds += deltaMS / 1000;
    for (const { object, view } of cells) view.update(stateOf(object), seconds);
  });

  /** An object on its tiles, in the middle of a cell. */
  function draw(object: GameObject, x: number, y: number): Cell {
    const card = new Graphics().roundRect(x, y, size.width, size.height, size.gap).fill(object.tiles ? "#322D49" : "#8D8798");
    const view = new ObjectView(object), image = texture(object.image), place = new Container();
    // Cards stay behind every object: a flame can go beyond its cell.
    cards.addChildAt(card, 0);
    cards.addChild(place);
    let width = image.width, height = image.height;
    if (object.size) {
      [width, height] = [object.size[0] * TILE, object.size[1] * TILE];
      view.position.set(MARGIN);
      for (const tile of object.tiles ?? []) {
        if (tile.type === "ship") place.addChild(new Sprite({ texture: texture(floor.image), x: tile.x * TILE, y: tile.y * TILE }));
        if (tile.type === "space") place.addChild(new Graphics().rect(tile.x * TILE, tile.y * TILE, TILE, TILE).fill("#14111F").stroke({ width: 2, color: "#5A5478", alignment: 1 }));
      }
    } else if (object.overlay) place.addChild(new Sprite(texture(floor.image)));
    place.addChild(view);
    place.position.set(x + (size.width - width) / 2, y + (size.height - height) / 2);
    return { object, view, x, y };
  }

  async function open(component: string) {
    const current = ++sheet, shown = objects.filter((o) => o.component === component);
    await loadImages([floor, ...shown]);
    if (current !== sheet) return; // another component was chosen while loading
    for (const child of cards.removeChildren()) child.destroy({ children: true });
    size = component === "shared" ? SMALL : LARGE;
    const rows = [...new Set(shown.map((o) => o.geometry))];
    cells = shown.map((o) => draw(o, size.label + ((o.tier ?? 1) - 1) * (size.width + size.gap), rows.indexOf(o.geometry) * (size.height + size.gap)));
    rows.forEach((row, i) => {
      const label = new Text({ text: row.replaceAll("_", "\n"), style: { fontFamily: "Segoe UI, sans-serif", fontSize: size === SMALL ? 26 : 56, fontWeight: "600", fill: "#F6F0E2" } });
      label.anchor.set(0, .5);
      label.position.set(0, i * (size.height + size.gap) + size.height / 2);
      cards.addChild(label);
    });
    const top = rows.indexOf(selected.geometry) * (size.height + size.gap);
    camera.show(-2 * size.gap, top - 2 * size.gap, size.label + 4 * (size.width + size.gap) + 3 * size.gap);
    mark();
  }

  function mark() {
    const cell = cells.find((c) => c.object === selected);
    frame.clear();
    if (cell) frame.roundRect(cell.x, cell.y, size.width, size.height, size.gap).stroke({ width: size.gap / 2, color: "#F5B92E" });
  }

  function select(object: GameObject) {
    selected = object;
    history.replaceState(null, "", `#/dev/assets/${object.id}`);
    drawMenu();
    drawDetail();
    mark();
  }

  function drawMenu() {
    const nodes: Node[] = [el("a", { className: "back", href: "#/dev" }, "← Development")];
    for (const [id, family] of Object.entries(catalog.families)) {
      const dot = el("i");
      dot.style.background = family.color;
      nodes.push(el("h2", {}, dot, family.name));
      for (const component of new Set(objects.filter((o) => o.family === id).map((o) => o.component))) {
        const first = objects.find((o) => o.component === component)!;
        const button = el("button", {
          onclick: () => {
            select(first);
            open(component).catch(fail);
          },
        }, component === "shared" ? "Hull, walls, doors, shots" : first.name);
        if (component === selected.component) button.setAttribute("aria-current", "true");
        nodes.push(button);
      }
    }
    const { scrollTop } = menu;
    menu.replaceChildren(...nodes);
    menu.scrollTop = scrollTop;
  }

  function drawDetail() {
    const o = selected, effect = effectOf(o), count = (type: string) => o.tiles?.filter((t) => t.type === type).length ?? 0;
    const change = (what: () => void) => { what(); drawDetail(); };
    const nodes: Node[] = [el("h1", {}, o.name), el("code", {}, o.id)];
    const facts = [
      o.tier && `Tier ${o.tier}`,
      count("ship") && `${count("ship")} in the ship`,
      count("space") && `${count("space")} in space`,
      effect && `${effect.does}, ${effect.range === "ship" ? "in the whole ship" : `up to ${effect.range} away`}`,
    ].filter(Boolean);
    if (facts.length) nodes.push(el("p", {}, facts.join(" · ")));
    if (o.trigger && o.trigger !== "always") nodes.push(el("h2", {}, "Trigger"), choice([[false, "At rest"], [true, o.trigger]], active, (v) => change(() => active = v)));
    if (o.levels) {
      const steps = Array.from({ length: o.levels + 1 }, (_, i): [number, string] => [i, String(i)]);
      nodes.push(el("h2", {}, o.family === "storage" ? "Stored items" : "Charges"), choice(steps, Math.min(level, o.levels), (v) => change(() => level = v)));
    }
    if (o.parts) nodes.push(el("h2", {}, "Separate parts"), el("ul", {}, ...o.parts.map((p) =>
      el("li", {}, `${p.kind} × ${p.at.length}`, el("small", {}, [p.animation?.type ?? "still", p.visible !== "always" && `visible: ${p.visible}`].filter(Boolean).join(", "))))));
    // The skill finds the drawing and its prompt from this name.
    const command = `/redraw ${o.component}/${o.geometry} `;
    const copy = el("button", { className: "copy", onclick: () => navigator.clipboard.writeText(command).then(() => copy.textContent = "Copied: paste it in Claude Code", fail) }, "Copy /redraw command");
    nodes.push(copy, el("details", {}, el("summary", {}, "JSON"), el("pre", {}, JSON.stringify(o, null, 2))));
    detail.replaceChildren(...nodes);
  }

  function fail(error: unknown) {
    console.error(error);
    detail.replaceChildren(el("h1", {}, "Something went wrong"), el("p", {}, String(error)));
  }

  drawMenu();
  drawDetail();
  await open(selected.component);

  return () => {
    sheet++;
    camera.destroy();
    closeCanvas(app);
  };
};
