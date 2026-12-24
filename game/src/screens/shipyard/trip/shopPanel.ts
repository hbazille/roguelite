import { ITEMS, roomFor } from "../../../sim/live";
import { objectOf, type Objects } from "../../../sim/objects";
import type { Offer } from "../../../sim/run";
import { el, replace } from "../../../ui";
import { type Picture, tierBadge } from "../../controls/controls";
import { factsOf, named } from "../../controls/facts";
import { painter } from "../../controls/painter";
import { scaleFor } from "../panels/partCard";
import type { Depot } from "./depot";

/** Size of the pictures, compared with those of the cards. */
const SMALL = .36;

/** Bottom right during a run: ammunition, components and crew, for money. What is not bought is lost at the jump. */
export function shopPanel(depot: Depot, picture: Picture) {
  const { objects } = depot.editor, money = el("small"), crew = el("p", { className: "aboard" }), list = el("div", { className: "wares" });
  const root = el("aside", { className: "plate shop" }, el("header", {}, el("h2", {}, "Shop"), money), list, crew), paint = painter(root);
  root.setAttribute("aria-label", "Shop");

  function row(offer: Offer) {
    const { name, about } = describe(offer, objects, picture), refused = depot.whyNotBuy(offer.id);
    const button = el("button", { disabled: !!refused, title: refused ?? "", onclick: () => depot.buy(offer.id) }, String(offer.price));
    button.setAttribute("aria-label", `Buy ${name}`);
    return el("div", {}, ...about, button);
  }

  return {
    root,
    update() {
      const { run } = depot, offers = run.shop?.filter((o) => o.kind === "item" || o.left) ?? [];
      root.hidden = !run.shop;
      money.textContent = `${run.hold.money ?? 0} money`;
      crew.textContent = `Aboard, ${run.crew.length} of ${roomFor(run.ship)}: ${run.crew.join(", ")}`;
      const machines = offers.filter((o) => o.kind === "component").map((o) => objectOf(objects, o.id));
      void paint(JSON.stringify(offers.map((o) => [o, depot.whyNotBuy(o.id)])), machines, () => replace(list, offers.map(row)));
    },
  };
}

/** What an offer is: its name, and what is shown before its price. */
function describe({ kind, id, left }: Offer, objects: Objects, picture: Picture): { name: string; about: HTMLElement[] } {
  if (kind !== "component") {
    const name = ITEMS.find((i) => i.id === id)?.name ?? id;
    return { name, about: [el("span", {}, name), el("small", {}, kind === "crew" ? "crew" : `${left} left`)] };
  }
  const object = objectOf(objects, id), facts = factsOf(object).map((fact) => fact.join(" ")).join("\n");
  const shown = el("span", { className: "machine", title: facts }, picture(object, scaleFor([object]) * SMALL), el("b", {}, object.name));
  return { name: named(object), about: [shown, tierBadge(object.tier)] };
}
