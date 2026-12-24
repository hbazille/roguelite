import type { Screen } from "../../router";
import { type GameObject, type MachineState, objectOf } from "../../sim/objects";
import { el, replace } from "../../ui";
import { imageUrl, loadCatalog, loadImages } from "../../view/objects";
import { drawDetail, type Mode, type Prompt } from "./detail";
import { openPreview } from "./preview";
import { openSheet } from "./sheet";

/** Browse every object: components on the left, all the versions of one in the middle, the selected object on the right. */
export const assets: Screen = async (root, path) => {
  const catalog = await loadCatalog(), objects = [...catalog.objects.values()];
  const prompts: Prompt[] = await fetch(imageUrl("prompts.json")).then((answer) => answer.ok ? answer.json() : []);

  let selected = catalog.objects.get(path) ?? objects[0]!;
  let mode: Mode = "action";
  let level = Infinity; // full, whatever the tier
  let shown = ""; // component on the sheet

  const menu = el("nav", { className: "menu" }), stage = el("main", { className: "stage" });
  const large = el("div", { className: "preview" }), text = el("div", { className: "text" });
  root.append(el("div", { className: "assets" }, menu, stage, el("aside", { className: "detail" }, large, text)));

  const stateOf = (o: GameObject): MachineState => ({ powered: mode !== "off", active: mode === "action", level: Math.min(level, o.levels ?? 0) });
  const preview = await openPreview(large, stateOf), sheet = await openSheet(stage, stateOf, select);

  function select(object: GameObject) {
    selected = object;
    history.replaceState(null, "", `#/dev/assets/${object.id}`);
    drawMenu();
    drawText();
    void draw();
  }

  async function draw() {
    const object = selected, group = objects.filter((o) => o.component === object.component);
    try {
      await loadImages([objectOf(catalog.objects, "floor"), ...group]);
      if (object !== selected || closed) return; // another choice was made while loading
      if (shown !== object.component) sheet.show(group, object);
      else sheet.mark(object);
      shown = object.component;
      preview.show(object);
    } catch (error) {
      console.error(error);
      text.replaceChildren(el("h1", {}, "Something went wrong"), el("p", {}, String(error)));
    }
  }

  function drawMenu() {
    const nodes: Node[] = [el("a", { className: "back", href: "#/dev" }, "← Development")];
    for (const [id, family] of Object.entries(catalog.families)) {
      const dot = el("i");
      dot.style.background = family.color;
      nodes.push(el("h2", {}, dot, family.name));
      for (const component of new Set(objects.filter((o) => o.family === id).map((o) => o.component))) {
        const first = objects.find((o) => o.component === component)!;
        const button = el("button", { onclick: () => select(first) }, component === "shared" ? "Hull, walls, doors, shots" : first.name);
        if (component === selected.component) button.setAttribute("aria-current", "true");
        nodes.push(button);
      }
    }
    replace(menu, nodes);
  }

  function drawText() {
    replace(text, drawDetail({
      object: selected,
      tiers: objects.filter((o) => o.component === selected.component && o.geometry === selected.geometry),
      color: catalog.families[selected.family]!.color,
      prompt: prompts.find((p) => p.names.includes(`${selected.component}/${selected.geometry}`)),
      mode,
      level,
      select,
      setMode: (value) => { mode = value; drawText(); },
      setLevel: (value) => { level = value >= (selected.levels ?? 0) ? Infinity : value; drawText(); },
      point: preview.point,
    }), text.parentElement!);
  }

  /** Arrows: tier and geometry. */
  function move(e: KeyboardEvent) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!step || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    const group = objects.filter((o) => o.component === selected.component), rows = [...new Set(group.map((o) => o.geometry))];
    const row = group.filter((o) => o.geometry === rows[Math.min(rows.length - 1, Math.max(0, rows.indexOf(selected.geometry) + step[1]!))]);
    const tier = Math.min(row.length, Math.max(1, (selected.tier ?? 1) + step[0]!));
    const next = row.find((o) => (o.tier ?? 1) === tier)!;
    if (next !== selected) select(next);
  }
  addEventListener("keydown", move);

  let closed = false;
  drawMenu();
  drawText();
  await draw();

  return () => {
    closed = true;
    removeEventListener("keydown", move);
    sheet.close();
    preview.close();
  };
};
