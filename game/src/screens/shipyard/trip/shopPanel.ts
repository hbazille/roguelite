import { ITEMS, roomFor } from "../../../sim/live";
import { objectOf } from "../../../sim/objects";
import type { Offer } from "../../../sim/run";
import { t } from "../../../text";
import { el, replace } from "../../../ui";
import type { Picture } from "../../controls/controls";
import { named } from "../../controls/facts";
import { aboutObject } from "../../controls/objectCard";
import { painter } from "../../controls/painter";
import { sign } from "../../controls/signs";
import type { Depot } from "./depot";

/**
 * The shop, in the middle of the screen: ammunition, components and crew, for money. `button` opens it.
 * What is not bought is lost at the jump.
 */
export function shopPanel(depot: Depot, picture: Picture) {
  const { objects } = depot.editor, money = el("b"), crew = el("small");
  const supplies = el("div", { className: "wares" }), people = el("div", { className: "wares" });
  const machines = el("div", { className: "machines" }), root = el("dialog", { className: "plate shop" }), paint = painter(root);
  const button = el("button", { className: "plain open-shop", onclick: () => root.showModal() }, t("Shop"));
  const close = el("button", { className: "round", title: t("Close"), onclick: () => root.close() }, "×");
  close.setAttribute("aria-label", t("Close the shop"));
  root.setAttribute("aria-label", t("Shop"));
  root.append(el("div", { className: "body" },
    el("header", {}, el("h2", {}, t("Shop")), el("span", { className: "purse" }, sign("money"), money), close),
    el("section", {}, el("h3", {}, t("Components"), el("small", {}, t("They wait beside the ship: place them before the jump, or store them"))), machines),
    el("section", {}, el("h3", {}, t("Supplies")), supplies), el("section", {}, el("h3", {}, t("Crew")), people, crew)));
  // A click beside it closes it, as Escape does.
  root.onclick = (e) => { if (e.target === root) root.close(); };

  function buyButton({ id, price }: Offer, name: string) {
    const refused = depot.whyNotBuy(id), buy = el("button", { className: "buy", disabled: !!refused }, sign("money"), String(price));
    buy.onclick = () => depot.buy(id);
    buy.title = refused ?? t("Buy for {price}", { price });
    buy.setAttribute("aria-label", t("Buy {name}", { name }));
    return buy;
  }

  function machineCard(offer: Offer) {
    const object = objectOf(objects, offer.id);
    return el("article", { className: "about" }, ...aboutObject(object, picture), buyButton(offer, named(object)));
  }

  function row(offer: Offer) {
    const isCrew = offer.kind === "crew", name = ITEMS.find((i) => i.id === offer.id)?.name ?? offer.id;
    const left = el("small", {}, isCrew ? "" : t("{count} left", { count: offer.left }));
    return el("div", {}, ...(isCrew ? [] : [sign(offer.id)]), el("span", {}, name), left, buyButton(offer, name));
  }

  return {
    root, button,
    update() {
      const { run } = depot, offers = run.shop?.filter((o) => o.kind === "item" || o.left) ?? [];
      const of = (kind: Offer["kind"]) => offers.filter((o) => o.kind === kind);
      button.hidden = !run.shop;
      money.textContent = String(run.hold.money ?? 0);
      crew.textContent = t("Aboard, {count} of {all}: {names}", { count: run.crew.length, all: roomFor(run.ship), names: run.crew.join(", ") });
      const pictured = of("component").map((o) => objectOf(objects, o.id));
      void paint(JSON.stringify(offers.map((o) => [o, depot.whyNotBuy(o.id)])), pictured, () => {
        replace(machines, of("component").length ? of("component").map(machineCard) : [el("p", {}, t("Nothing left"))]);
        replace(supplies, of("item").map(row));
        replace(people, of("crew").length ? of("crew").map(row) : [el("p", {}, t("Nobody left"))]);
      });
    },
  };
}
