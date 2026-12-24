import { type GameObject, isStorage } from "../../sim/objects";
import { effectOf, needed, problems, type PlacedComponent } from "../../sim/ship";
import { el, replace } from "../../ui";
import { loadImages } from "../../view/objects";
import type { Editor, Tool } from "./editor";
import { type Icon, icon } from "./icons";
import { actionOf, type Mode, type Preview } from "./preview";

const TIERS = [1, 2, 3, 4];
const TOOLS: { id: Tool; name: string; key: string }[] = [
  { id: "select", name: "Select", key: "V" },
  { id: "floor", name: "Floor", key: "F" },
  { id: "wall", name: "Wall", key: "W" },
  { id: "door", name: "Door", key: "D" },
  { id: "erase", name: "Erase", key: "X" },
];

const press = (button: HTMLElement, on: boolean) => button.setAttribute("aria-pressed", String(on));

/** A button with an icon, its name and its shortcut. */
function toolButton(image: Icon, label: string, key: string, run: () => void, className = "") {
  return el("button", { className: `tool ${className}`, title: `${label} (${key})`, onclick: run }, icon(image), el("span", {}, label), el("kbd", {}, key));
}

/** T1 to T4, each in its metal. */
function tierPicker(label: (tier: number) => string, now: () => number, pick: (tier: number) => void) {
  const buttons = TIERS.map((tier) => el("button", { className: `tier t${tier}`, title: label(tier), onclick: () => pick(tier) }, `T${tier}`));
  return { root: el("div", { className: "tiers" }, ...buttons), update: () => buttons.forEach((b, i) => press(b, now() === i + 1)) };
}
const partTier = (editor: Editor) => tierPicker((tier) => `Tier ${tier} (${tier})`, () => editor.tier, (tier) => editor.setTier(tier));

/** Bottom of the screen: the tools, and what the keys do now. */
export function dock(editor: Editor) {
  const buttons = TOOLS.map(({ id, name, key }) => el("button", { className: `tool ${id}`, title: `${name} (${key})`, onclick: () => editor.setTool(id) }, icon(id as Icon), el("span", {}, name), el("kbd", {}, key)));
  const tiers = partTier(editor), hint = el("div", { className: "hint" });
  const extra = el("div", { className: "plate extra" }, tiers.root);
  const root = el("div", { className: "dock" }, hint, extra, el("div", { className: "plate tools" }, ...buttons));
  const say = (): [string, string][] => {
    const { held, tool, selected } = editor;
    if (held) return [["Click", held.last ? "place another" : "place"], ...(editor.canTurn(held) ? [["R", "turn"]] as [string, string][] : []), ["Esc", held.from ? "put back" : "done"]];
    if (tool === "floor") return [["Drag", "add floor"], ["Right drag", "move the view"], ["Esc", "done"]];
    if (tool === "wall" || tool === "door") return [["Drag", `add ${tool}s in a line`], ["1–4", "tier"], ["Esc", "done"]];
    if (tool === "erase") return [["Drag", "erase the same kind"], ["Esc", "done"]];
    if (selected && "upgrade" in selected) return [...(selected.upgrade.type === "door" ? [["O", "open or close"]] as [string, string][] : []), ["Del", "remove"], ["Esc", "deselect"]];
    if (selected) return [["Drag", "move"], ["Del", "remove"], ["Esc", "deselect"]];
    return [["Drag", "move the view"], ["Wheel", "zoom"], ["Click", "select"]];
  };
  return {
    root,
    update() {
      TOOLS.forEach(({ id }, i) => press(buttons[i]!, editor.tool === id && !editor.held));
      tiers.update();
      extra.hidden = editor.tool !== "wall" && editor.tool !== "door";
      hint.replaceChildren(...say().map(([key, what]) => el("span", {}, el("kbd", {}, key), what)));
    },
  };
}

/** Left side: the parts to build with. `parts` is what the player can take: everything here, the offers of a shop in the game. */
export function partsPanel(editor: Editor, parts: GameObject[], colors: Record<string, { name: string; color: string }>, picture: (object: GameObject, scale: number) => HTMLElement, carry: (e: PointerEvent, drop: boolean) => void) {
  const components = [...new Set(parts.map((p) => p.component))];
  const kindOf = (name: string) => parts.find((p) => p.component === name)!;
  let component = components[0]!, shown = "";
  // Three steps, from the largest to the smallest: category, component, version. Only the versions have an image.
  const families = [...new Set(parts.map((p) => p.family))].map((id) => {
    const button = el("button", { className: "family", onclick: () => show(components.find((c) => kindOf(c).family === id)!) }, colors[id]!.name);
    button.style.setProperty("--family", colors[id]!.color);
    return { id, button };
  });
  const names = components.map((id) => ({ id, family: kindOf(id).family, button: el("button", { className: "kind", onclick: () => show(id) }, kindOf(id).name) }));
  const hull = tierPicker((tier) => `Hull of tier ${tier}`, () => editor.ship.hull, (tier) => editor.setHull(tier));
  const tiers = partTier(editor), kinds = el("div", { className: "kinds" }, ...names.map((k) => k.button)), cards = el("div", { className: "cards" });
  const root = el("aside", { className: "plate parts-panel" }, el("header", {}, el("h2", {}, "Parts"), tiers.root), el("nav", { className: "families" }, ...families.map((f) => f.button)), kinds, cards,
    el("footer", {}, el("h2", {}, "Hull"), hull.root));
  const offer = (name: string) => parts.filter((p) => p.component === name && p.tier === editor.tier);

  /** Hold the button and drag to the board, or click, then click on the board. */
  function take(e: PointerEvent, id: string) {
    if (e.button !== 0) return;
    (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    editor.hold(id);
    const from = { x: e.clientX, y: e.clientY }, events = new AbortController(), { signal } = events;
    const far = (now: PointerEvent) => Math.hypot(now.clientX - from.x, now.clientY - from.y) > 8;
    addEventListener("pointermove", (now) => { if (far(now)) carry(now, false); }, { signal });
    for (const end of ["pointerup", "pointercancel"] as const) addEventListener(end, (now) => {
      events.abort();
      if (end === "pointerup" && far(now)) carry(now, true);
    }, { signal });
  }

  /** Open a component, and its category. */
  function show(name: string) {
    component = name;
    update();
  }

  async function drawCards() {
    const list = offer(component), key = `${component} ${editor.tier}`;
    shown = key;
    await loadImages(list);
    if (shown !== key || !root.isConnected) return;
    // The same scale for all, as large as the largest allows.
    const scale = Math.min(40, 72 / Math.max(...list.flatMap((o) => o.size!)));
    replace(cards, list.map((o) => {
      const button = el("button", { className: "card" }, picture(o, scale), el("span", {}, o.geometry.toUpperCase()));
      button.setAttribute("aria-label", `${o.name} ${o.geometry.toUpperCase()} T${o.tier}`);
      button.dataset.id = o.id;
      button.onpointerdown = (e) => take(e, o.id);
      // By the keyboard only: the pointer already took it.
      button.onclick = (e) => { if (e.detail === 0) editor.hold(o.id); };
      return button;
    }));
    cards.scrollTop = 0;
    mark();
  }

  function mark() {
    for (const button of cards.querySelectorAll<HTMLElement>(".card")) press(button, button.dataset.id === editor.held?.id);
    const { family } = kindOf(component);
    kinds.style.setProperty("--family", colors[family]!.color);
    for (const { id, button } of families) press(button, id === family);
    for (const kind of names) {
      kind.button.hidden = kind.family !== family;
      press(kind.button, kind.id === component);
    }
  }

  function update() {
    tiers.update();
    hull.update();
    if (shown !== `${component} ${editor.tier}`) void drawCards();
    mark();
  }
  return { root, update, show };
}

/** Right side: what is selected or in hand. On top, what can be done with it; below, its details, which scroll when the screen is too low. */
export function inspector(editor: Editor, preview: Preview, picture: (object: GameObject, scale: number) => HTMLElement) {
  const head = el("div", { className: "head" }), body = el("div", { className: "body" }), root = el("aside", { className: "plate inspector" }, head, body);
  let drawn = "";
  const remove = () => toolButton("erase", "Remove", "Del", () => editor.remove(), "danger");

  function commands(object: GameObject, placed?: PlacedComponent) {
    const turn = toolButton("turn", "Turn", "R", () => editor.turn(1));
    turn.disabled = !editor.canTurn(object);
    if (turn.disabled) turn.title = "Faces the stern";
    const move = toolButton("move", "Move", "M", () => { if (placed) editor.lift(placed); });
    const copy = toolButton("copy", "Copy", "C", () => { if (placed) editor.hold(placed.id, placed.rotation); });
    move.disabled = copy.disabled = !placed;
    // What this machine can be shown doing.
    const action = actionOf(object), now = preview.mode(object, true);
    const modes: [Mode, string][] = [["off", "Off"], ["running", "On"], ...(action ? [["action", action[0]!.toUpperCase() + action.slice(1)] as [Mode, string]] : [])];
    const states = el("div", { className: "states" }, ...modes.map(([mode, name]) => {
      const button = el("button", { onclick: () => preview.try(object, mode) }, name);
      press(button, mode === now);
      return button;
    }));
    states.setAttribute("aria-label", "State of this machine");
    return [el("div", { className: "acts" }, turn, move, copy, remove()), states];
  }

  function component(object: GameObject, placed?: PlacedComponent) {
    const effect = effectOf(object), count = (type: string) => object.tiles?.filter((t) => t.type === type).length ?? 0;
    const facts: [string, string][] = [
      ...(count("ship") ? [["Floor", `${count("ship")} ${count("ship") === 1 ? "tile" : "tiles"}`] as [string, string]] : []),
      ...(count("space") ? [["In space", `${count("space")} ${count("space") === 1 ? "tile" : "tiles"}`] as [string, string]] : []),
      ...(object.levels ? [[isStorage(object) ? "Slots" : "Charges", String(object.levels)] as [string, string]] : []),
      ...(effect ? [["Reach", effect.range === "ship" ? "Whole ship" : `${effect.range} ${effect.range === 1 ? "tile" : "tiles"}`] as [string, string]] : []),
    ];
    return [
      el("div", { className: "portrait" }, picture(object, Math.min(72, 210 / Math.max(...object.size!)))),
      el("h2", {}, object.name), el("div", { className: "line" }, el("span", { className: `tier t${object.tier}` }, `T${object.tier}`), el("small", {}, placed ? "On the ship" : "In hand")),
      el("dl", {}, ...facts.flatMap(([name, value]) => [el("dt", {}, name), el("dd", {}, value)])),
    ];
  }

  return {
    root,
    async update() {
      const { held, selected } = editor;
      root.hidden = !held && !selected;
      const placed = selected && "component" in selected ? selected.component : undefined, id = held?.id ?? placed?.id;
      const key = JSON.stringify([held?.id, held && !held.from, selected, id && preview.mode(editor.object({ id }), true)]);
      if (drawn === key) return;
      drawn = key;
      if (id) {
        const object = editor.object({ id });
        await loadImages([object]);
        if (drawn !== key) return;
        replace(head, commands(object, placed));
        replace(body, component(object, placed));
      } else if (selected && "upgrade" in selected) {
        const { type, tier, open } = selected.upgrade;
        const door = type === "door" ? [toolButton("door", open ? "Close" : "Open", "O", () => editor.toggleDoor())] : [];
        replace(head, [el("div", { className: "acts" }, ...door, remove())]);
        replace(body, [
          el("h2", {}, type === "door" ? "Door" : "Wall"), el("div", { className: "line" }, el("span", { className: `tier t${tier}` }, `T${tier}`), el("small", {}, type === "door" ? open ? "Open" : "Closed" : "Always closed")),
        ]);
      }
    },
  };
}

/** Bottom right corner: the button that makes whole ships, and its panel above. */
export function generatorDock(content: HTMLElement) {
  const panel = el("aside", { className: "plate generator", hidden: true }, content);
  const button = el("button", { onclick: () => show(!!panel.hidden) }, icon("dice"), "Generate a ship");
  const show = (open: boolean) => {
    panel.hidden = !open;
    press(button, open);
  };
  show(false);
  return { root: el("div", { className: "maker" }, panel, el("div", { className: "plate" }, button)), close: () => show(false) };
}

export interface Command { name: string; run: () => void }

/** Top of the screen: the state of the ship, history, view. */
export function topBar(editor: Editor, { exit, commands, power, center, find }: { exit: { label: string; href: string }; commands: Command[]; power: { on: boolean; toggle: () => void }; center: () => void; find: (component: string) => void }) {
  const status = el("div", { className: "status" }), tiles = el("strong"), machines = el("strong");
  status.setAttribute("role", "status");
  const small = (image: Icon, label: string, key: string, run: () => void) => {
    const button = el("button", { className: "round", title: `${label} (${key})`, onclick: run }, icon(image));
    button.setAttribute("aria-label", label);
    return button;
  };
  const undo = small("undo", "Undo", "Ctrl+Z", editor.undo), redo = small("redo", "Redo", "Ctrl+Y", editor.redo);
  const run = small("power", "Activate", "P", power.toggle), menu = el("details", { className: "menu-box" }, el("summary", { title: "Ship file" }, icon("menu")));
  menu.append(el("div", { className: "plate" }, ...commands.map((c) => el("button", { onclick: () => { menu.open = false; c.run(); } }, c.name))));
  const checklist = el("div", { className: "checklist" });
  checklist.setAttribute("aria-label", "Needed to fly");
  const root = el("header", { className: "top" },
    el("div", { className: "plate brand" }, el("a", { href: exit.href }, `← ${exit.label}`), el("h1", {}, "Shipyard")),
    el("div", { className: "middle" }, el("div", { className: "plate state" }, status, el("span", {}, tiles, " tiles"), el("span", {}, machines, " machines")), checklist),
    el("div", { className: "plate view" }, undo, redo, small("center", "Center the ship", "Home", center), run, menu));
  return {
    root,
    update() {
      const { ship, objects } = editor, broken = problems(ship, objects), needs = needed(ship, objects), lacks = needs.filter((n) => !n.found);
      const reasons = [...new Set(broken.map((p) => p.rule)), ...(lacks.length ? ["Not ready to fly"] : [])];
      // The component being moved is not missing: it is in hand.
      const text = editor.held?.from ? "Moving a machine" : reasons[0] ?? "Ready to fly";
      status.textContent = text;
      status.className = `status ${editor.held?.from ? "" : reasons.length ? "bad" : "good"}`;
      status.title = reasons.join("\n");
      // What is still to place, one click away from its versions.
      checklist.hidden = !lacks.length || !!editor.held?.from;
      checklist.replaceChildren(...needs.map(({ component, name, found }) => {
        const button = el("button", { className: found ? "found" : "", title: found ? "On the ship" : "Show the parts", onclick: () => find(component) }, `${found ? "✓" : "✕"} ${name}`);
        return button;
      }));
      tiles.textContent = String(ship.tiles.length);
      machines.textContent = String(ship.components.length);
      undo.disabled = !editor.canUndo;
      redo.disabled = !editor.canRedo;
      press(run, power.on);
    },
  };
}

