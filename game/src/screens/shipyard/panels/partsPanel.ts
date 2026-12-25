import type { GameObject } from "../../../sim/objects";
import { t } from "../../../text";
import { el, press, replace } from "../../../ui";
import type { Catalog } from "../../../view/objects";
import { type Picture, tierPicker } from "../../controls/controls";
import { painter } from "../../controls/painter";
import type { Editor } from "../editor";
import { scaleFor } from "../../controls/objectCard";
import { type Carry, partCard } from "./partCard";
import { partTier } from "./partTier";

interface Options {
  /** What the player can take. */
  parts: GameObject[];
  colors: Catalog["families"];
  picture: Picture;
  carry: Carry;
}

/** Left side: the parts to build with. Three steps, from the largest to the smallest: category, component, version. */
export function partsPanel(editor: Editor, { parts, colors, picture, carry }: Options) {
  const components = [...new Set(parts.map((p) => p.component))];
  const kindOf = (name: string) => parts.find((p) => p.component === name)!;
  let component = components[0]!;
  const families = [...new Set(parts.map((p) => p.family))].map((id) => {
    const button = el("button", { className: "family", onclick: () => show(components.find((c) => kindOf(c).family === id)!) }, colors[id]!.name);
    button.style.setProperty("--family", colors[id]!.color);
    button.dataset.family = id;
    return { id, button };
  });
  const names = components.map((id) => {
    const { family, name } = kindOf(id);
    const button = el("button", { className: "kind", onclick: () => show(id) }, name);
    button.dataset.kind = id;
    return { id, family, button };
  });
  const hull = tierPicker((tier) => t("Hull of tier {tier}", { tier }), () => editor.ship.hull, (tier) => editor.setHull(tier));
  const tiers = partTier(editor), kinds = el("div", { className: "kinds" }, ...names.map((k) => k.button)), cards = el("div", { className: "cards" });
  const root = el("aside", { className: "plate parts-panel" },
    el("header", {}, el("h2", {}, t("Parts")), tiers.root),
    el("nav", { className: "families" }, ...families.map((f) => f.button)),
    kinds, cards,
    el("footer", {}, el("h2", {}, t("Hull")), hull.root));
  const paint = painter(root), offer = (name: string) => parts.filter((p) => p.component === name && p.tier === editor.tier);

  /** Open a component, and its category. */
  function show(name: string) {
    component = name;
    update();
  }

  function drawCards() {
    const list = offer(component), scale = scaleFor(list);
    replace(cards, list.map((o) => partCard(editor, o, o.geometry.toUpperCase(), scale, { picture, carry })));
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
    void paint(`${component} ${editor.tier}`, offer(component), drawCards);
    mark();
  }
  return { root, update, show };
}
