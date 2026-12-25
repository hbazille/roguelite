import { ITEMS, roomFor } from "../../../sim/live";
import { objectOf } from "../../../sim/objects";
import type { Offer } from "../../../sim/run";
import { el, replace } from "../../../ui";
import { type Picture, tierBadge } from "../../controls/controls";
import { factsOf, list, named } from "../../controls/facts";
import { painter } from "../../controls/painter";
import { sign } from "../../controls/signs";
import { scaleFor } from "../panels/partCard";
import type { Depot } from "./depot";

/** Size of the pictures, compared with those of the cards. */
const LARGE = 1.6;

/**
 * The shop, in the middle of the screen: ammunition, components and crew, for money. `button` opens it.
 * What is not bought is lost at the jump.
 */
export function shopPanel(depot: Depot, picture: Picture) {
  const { objects } = depot.editor, money = el("b"), crew = el("small");
  const supplies = el("div", { className: "wares" }), people = el("div", { className: "wares" });
  const machines = el("div", { className: "machines" }), root = el("dialog", { className: "plate shop" }), paint = painter(root);
  const button = el("button", { className: "plain open-shop", onclick: () => root.showModal() }, "Shop");
  const close = el("button", { className: "round", title: "Close", onclick: () => root.close() }, "×");
  close.setAttribute("aria-label", "Close the shop");
  root.setAttribute("aria-label", "Shop");
  root.append(el("div", { className: "body" },
    el("header", {}, el("h2", {}, "Shop"), el("span", { className: "purse" }, sign("money"), money), close),
    el("section", {}, el("h3", {}, "Components", el("small", {}, "They wait beside the ship: place them before the jump, or store them")), machines),
    el("section", {}, el("h3", {}, "Supplies"), supplies), el("section", {}, el("h3", {}, "Crew"), people, crew)));
  // A click beside it closes it, as Escape does.
  root.onclick = (e) => { if (e.target === root) root.close(); };

  function buyButton({ id, price }: Offer, name: string) {
    const refused = depot.whyNotBuy(id), buy = el("button", { className: "buy", disabled: !!refused }, sign("money"), String(price));
    buy.onclick = () => depot.buy(id);
    buy.title = refused ?? `Buy for ${price}`;
    buy.setAttribute("aria-label", `Buy ${name}`);
    return buy;
  }

  function machineCard(offer: Offer) {
    const object = objectOf(objects, offer.id);
    return el("article", {}, el("div", { className: "shown" }, picture(object, scaleFor([object]) * LARGE)),
      el("header", {}, el("b", {}, object.name), tierBadge(object.tier)), list(factsOf(object)), buyButton(offer, named(object)));
  }

  function row(offer: Offer) {
    const isCrew = offer.kind === "crew", name = ITEMS.find((i) => i.id === offer.id)?.name ?? offer.id;
    const left = el("small", {}, isCrew ? "" : `${offer.left} left`);
    return el("div", {}, ...(isCrew ? [] : [sign(offer.id)]), el("span", {}, name), left, buyButton(offer, name));
  }

  return {
    root, button,
    update() {
      const { run } = depot, offers = run.shop?.filter((o) => o.kind === "item" || o.left) ?? [];
      const of = (kind: Offer["kind"]) => offers.filter((o) => o.kind === kind);
      button.hidden = !run.shop;
      money.textContent = String(run.hold.money ?? 0);
      crew.textContent = `Aboard, ${run.crew.length} of ${roomFor(run.ship)}: ${run.crew.join(", ")}`;
      const pictured = of("component").map((o) => objectOf(objects, o.id));
      void paint(JSON.stringify(offers.map((o) => [o, depot.whyNotBuy(o.id)])), pictured, () => {
        replace(machines, of("component").length ? of("component").map(machineCard) : [el("p", {}, "Nothing left")]);
        replace(supplies, of("item").map(row));
        replace(people, of("crew").length ? of("crew").map(row) : [el("p", {}, "Nobody left")]);
      });
    },
  };
}
