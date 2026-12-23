import type { GameObject } from "../../sim/objects";
import { effectOf, missing, problems, type PlacedComponent } from "../../sim/ship";
import { el, replace } from "../../ui";
import { loadImages } from "../../view/objects";
import type { Editor, Tool } from "./editor";
import { type Icon, icon } from "./icons";

const TIERS = [1, 2, 3, 4];
const TOOLS: { id: Tool; name: string; key: string }[] = [
  { id: "select", name: "Select", key: "V" },
  { id: "floor", name: "Floor", key: "F" },
  { id: "wall", name: "Wall", key: "W" },
  { id: "door", name: "Door", key: "D" },
  { id: "erase", name: "Erase", key: "X" },
];

const press = (button: HTMLElement, on: boolean) => button.setAttribute("aria-pressed", String(on));

/** A button with an icon, and its shortcut. */
function action(image: Icon, label: string, key: string, run: () => void, className = "") {
  const button = el("button", { className: `act ${className}`, onclick: run }, icon(image), el("span", {}, label), ...(key ? [el("kbd", {}, key)] : []));
  if (key) button.title = `${label} (${key})`;
  return button;
}

/** T1 to T4, each in its metal. */
function tierPicker(editor: Editor) {
  const buttons = TIERS.map((tier) => el("button", { className: `tier t${tier}`, title: `Tier ${tier} (${tier})`, onclick: () => editor.setTier(tier) }, `T${tier}`));
  return { root: el("div", { className: "tiers" }, ...buttons), update: () => buttons.forEach((b, i) => press(b, editor.tier === i + 1)) };
}

/** Bottom of the screen: the tools, and what the keys do now. */
export function dock(editor: Editor) {
  const buttons = TOOLS.map(({ id, name, key }) => el("button", { className: `tool ${id}`, title: `${name} (${key})`, onclick: () => editor.setTool(id) }, icon(id as Icon), el("span", {}, name), el("kbd", {}, key)));
  const tiers = tierPicker(editor), hint = el("div", { className: "hint" });
  const extra = el("div", { className: "plate extra" }, tiers.root);
  const root = el("div", { className: "dock" }, hint, extra, el("div", { className: "plate tools" }, ...buttons));
  const say = (): [string, string][] => {
    const { held, tool, selected } = editor;
    if (held) return [["Click", "place"], ...(held.from ? [] : [["Shift", "place several"]] as [string, string][]), ...(editor.canTurn(held) ? [["R", "turn"]] as [string, string][] : []), ["Esc", held.from ? "put back" : "drop"]];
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
  let component = components[0]!, shown = "", icons = 0;
  const tiers = tierPicker(editor), kinds = el("div", { className: "kinds" }), title = el("div", { className: "title" }), cards = el("div", { className: "cards" });
  const root = el("aside", { className: "plate parts-panel" }, el("header", {}, el("h2", {}, "Parts"), tiers.root), kinds, title, cards);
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

  async function drawKinds() {
    const now = ++icons, first = components.map((c) => offer(c)[0]).filter((o) => !!o);
    await loadImages(first);
    if (now !== icons || !root.isConnected) return;
    replace(kinds, first.map((o) => {
      const { color } = colors[o.family]!, size = Math.max(...o.size!);
      const button = el("button", { className: "kind", title: o.name, onclick: () => { component = o.component; update(); } }, picture(o, 44 / size));
      button.setAttribute("aria-label", o.name);
      button.style.setProperty("--family", color);
      button.dataset.component = o.component;
      return button;
    }));
    mark();
  }

  async function drawCards() {
    const list = offer(component), key = `${component} ${editor.tier}`, first = list[0];
    shown = key;
    const family = first && colors[first.family];
    title.replaceChildren(el("strong", {}, first?.name ?? ""), el("small", {}, family?.name ?? ""));
    title.style.setProperty("--family", family?.color ?? "");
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
    for (const button of kinds.querySelectorAll<HTMLElement>(".kind")) press(button, button.dataset.component === component);
  }

  let tier = 0;
  function update() {
    tiers.update();
    if (tier !== editor.tier) void drawKinds();
    tier = editor.tier;
    if (shown !== `${component} ${editor.tier}`) void drawCards();
    mark();
  }
  return { root, update };
}

/** Right side: what is selected or in hand, and what can be done with it. */
export function inspector(editor: Editor, picture: (object: GameObject, scale: number) => HTMLElement) {
  const root = el("aside", { className: "plate inspector" });
  let drawn = "";

  function component(object: GameObject, placed?: PlacedComponent) {
    const effect = effectOf(object), count = (type: string) => object.tiles?.filter((t) => t.type === type).length ?? 0;
    const facts: [string, string][] = [
      ["Floor", `${count("ship")} ${count("ship") === 1 ? "tile" : "tiles"}`],
      ...(count("space") ? [["In space", `${count("space")} ${count("space") === 1 ? "tile" : "tiles"}`] as [string, string]] : []),
      ...(object.levels ? [[object.family === "storage" ? "Slots" : "Charges", String(object.levels)] as [string, string]] : []),
      ...(effect ? [["Reach", effect.range === "ship" ? "Whole ship" : `${effect.range} ${effect.range === 1 ? "tile" : "tiles"}`] as [string, string]] : []),
    ];
    const turns = editor.canTurn(object);
    const turn = action("turn", turns ? "Turn" : "Faces the stern", turns ? "R" : "", () => editor.turn(1));
    turn.disabled = !turns;
    return [
      el("div", { className: "portrait" }, picture(object, Math.min(72, 210 / Math.max(...object.size!)))),
      el("h2", {}, object.name), el("div", { className: "line" }, el("span", { className: `tier t${object.tier}` }, `T${object.tier}`), el("small", {}, placed ? "On the ship" : "In hand")),
      el("dl", {}, ...facts.flatMap(([name, value]) => [el("dt", {}, name), el("dd", {}, value)])),
      el("div", { className: "acts" }, turn,
        ...(placed ? [action("move", "Move", "M", () => editor.lift(placed)), action("copy", "Copy", "C", () => editor.hold(placed.id, placed.rotation))] : []),
        action("erase", placed ? "Remove" : "Throw away", "Del", () => editor.remove(), "danger")),
    ];
  }

  return {
    root,
    async update() {
      const { held, selected } = editor;
      root.hidden = !held && !selected;
      const key = JSON.stringify([held?.id, held && !held.from, selected]);
      if (drawn === key) return;
      drawn = key;
      const placed = selected && "component" in selected ? selected.component : undefined, id = held?.id ?? placed?.id;
      if (id) {
        const object = editor.object({ id });
        await loadImages([object]);
        if (drawn === key) replace(root, component(object, placed));
      } else if (selected && "upgrade" in selected) {
        const { type, tier, open } = selected.upgrade;
        replace(root, [
          el("h2", {}, type === "door" ? "Door" : "Wall"), el("div", { className: "line" }, el("span", { className: `tier t${tier}` }, `T${tier}`), el("small", {}, type === "door" ? open ? "Open" : "Closed" : "Always closed")),
          el("div", { className: "acts" }, ...(type === "door" ? [action("door", open ? "Close" : "Open", "O", () => editor.toggleDoor())] : []), action("erase", "Remove", "Del", () => editor.remove(), "danger")),
        ]);
      }
    },
  };
}

export interface Command { name: string; run: () => void }

/** Top of the screen: the state of the ship, history, view. */
export function topBar(editor: Editor, { exit, commands, power, center }: { exit: { label: string; href: string }; commands: Command[]; power: { on: boolean; toggle: () => void }; center: () => void }) {
  const status = el("div", { className: "status" }), tiles = el("strong"), machines = el("strong");
  status.setAttribute("role", "status");
  const small = (image: Icon, label: string, key: string, run: () => void) => {
    const button = el("button", { className: "round", title: `${label} (${key})`, onclick: run }, icon(image));
    button.setAttribute("aria-label", label);
    return button;
  };
  const undo = small("undo", "Undo", "Ctrl+Z", editor.undo), redo = small("redo", "Redo", "Ctrl+Y", editor.redo);
  const run = small("power", "Power on", "P", power.toggle), menu = el("details", { className: "menu-box" }, el("summary", { title: "Ship file" }, icon("menu")));
  menu.append(el("div", { className: "plate" }, ...commands.map((c) => el("button", { onclick: () => { menu.open = false; c.run(); } }, c.name))));
  const root = el("header", { className: "top" },
    el("div", { className: "plate brand" }, el("a", { href: exit.href }, `← ${exit.label}`), el("h1", {}, "Shipyard")),
    el("div", { className: "plate state" }, status, el("span", {}, tiles, " tiles"), el("span", {}, machines, " machines")),
    el("div", { className: "plate view" }, undo, redo, small("center", "Center the ship", "Home", center), run, menu));
  return {
    root,
    update() {
      const { ship, objects } = editor, broken = problems(ship, objects), reasons = [...new Set(broken.map((p) => p.rule)), ...missing(ship, objects)];
      // The component being moved is not missing: it is in hand.
      const text = editor.held?.from ? "Moving a machine" : reasons[0] ?? "Ready to fly";
      status.textContent = text;
      status.className = `status ${editor.held?.from ? "" : reasons.length ? "bad" : "good"}`;
      status.title = reasons.join("\n");
      tiles.textContent = String(ship.tiles.length);
      machines.textContent = String(ship.components.length);
      undo.disabled = !editor.canUndo;
      redo.disabled = !editor.canRedo;
      press(run, power.on);
    },
  };
}

