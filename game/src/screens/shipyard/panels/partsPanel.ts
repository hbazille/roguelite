import type { GameObject } from "../../../sim/objects";
import { el, press, replace } from "../../../ui";
import { type Catalog, loadImages } from "../../../view/objects";
import { type Picture, tierPicker } from "../../controls/controls";
import type { Editor } from "../editor";
import { partTier } from "./partTier";

interface Options {
  /** What the player can take: everything in the development module, the offers of a shop in the game. */
  parts: GameObject[];
  colors: Catalog["families"];
  picture: Picture;
  /** Moves the component taken over the board; `drop` when it is released. */
  carry: (e: PointerEvent, drop: boolean) => void;
}

/** Left side: the parts to build with. Three steps, from the largest to the smallest: category, component, version. */
export function partsPanel(editor: Editor, { parts, colors, picture, carry }: Options) {
  const components = [...new Set(parts.map((p) => p.component))];
  const kindOf = (name: string) => parts.find((p) => p.component === name)!;
  let component = components[0]!, shown = "";
  const families = [...new Set(parts.map((p) => p.family))].map((id) => {
    const button = el("button", { className: "family", onclick: () => show(components.find((c) => kindOf(c).family === id)!) }, colors[id]!.name);
    button.style.setProperty("--family", colors[id]!.color);
    return { id, button };
  });
  const names = components.map((id) => {
    const { family, name } = kindOf(id);
    return { id, family, button: el("button", { className: "kind", onclick: () => show(id) }, name) };
  });
  const hull = tierPicker((tier) => `Hull of tier ${tier}`, () => editor.ship.hull, (tier) => editor.setHull(tier));
  const tiers = partTier(editor), kinds = el("div", { className: "kinds" }, ...names.map((k) => k.button)), cards = el("div", { className: "cards" });
  const root = el("aside", { className: "plate parts-panel" },
    el("header", {}, el("h2", {}, "Parts"), tiers.root),
    el("nav", { className: "families" }, ...families.map((f) => f.button)),
    kinds, cards,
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
