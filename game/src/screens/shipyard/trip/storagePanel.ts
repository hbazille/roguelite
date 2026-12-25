import { slotsFor } from "../../../sim/live";
import { castOff, PRICES, slotsOn } from "../../../sim/run";
import { objectOf, TIERS } from "../../../sim/objects";
import { setHull } from "../../../sim/ship";
import { t } from "../../../text";
import { el } from "../../../ui";
import { type Picture, tierPicker } from "../../controls/controls";
import { tiles } from "../../controls/facts";
import { sign } from "../../controls/signs";
import type { Carry } from "../panels/partCard";
import type { Depot } from "./depot";
import { countersPart, sparesPart } from "./stock";

/** Left side during a run: what the storage holds, and the hull. */
export function storagePanel(depot: Depot, shown: { picture: Picture; carry: Carry }) {
  const { editor } = depot, slots = el("small"), left = el("p", { className: "left" }), hull = hullPicker(depot);
  const parts = [countersPart(depot), sparesPart(depot, shown)];
  return {
    root: el("aside", { className: "plate parts-panel stock" },
      el("header", {}, el("h2", {}, t("Storage")), slots), el("div", { className: "scroll" }, ...parts.map((p) => p.root)),
      left, el("footer", {}, el("h2", {}, t("Hull")), hull.root)),
    update() {
      const { whole, objects } = editor, lost = leftBehind(depot);
      for (const part of [...parts, hull]) part.update();
      slots.textContent = t("{count} of {all} slots", { count: slotsFor(depot.hold), all: slotsOn(whole, objects) });
      left.hidden = !lost.length || !!editor.held?.from;
      left.textContent = t("Not held to the bridge, left behind by the jump: {names}", { names: lost.join(", ") });
    },
  };
}

/** The tiers of the hull, with the scrap that each one costs: it never goes back down. */
function hullPicker(depot: Depot) {
  const { editor } = depot;
  const { root, update } = tierPicker((tier) => t("Hull of tier {tier}", { tier }), () => editor.ship.hull, (tier) => editor.setHull(tier));
  const buttons = [...root.querySelectorAll("button")], prices = TIERS.map(() => el("span", { className: "price" }));
  return {
    root: el("div", { className: "hulls" }, root, el("div", {}, ...prices)),
    update() {
      const { whole } = editor;
      update();
      TIERS.forEach((tier, i) => {
        const price = PRICES.hull.slice(depot.before.hull, tier).reduce((sum, step) => sum + step, 0);
        buttons[i]!.disabled = tier < depot.before.hull || tier !== whole.hull && !!depot.whyNotBuild(setHull(whole, tier));
        prices[i]!.replaceChildren(...(price ? [sign("scrap"), String(price)] : []));
      });
    },
  };
}

/** What the jump would leave behind, in words. */
function leftBehind({ editor: { whole, objects } }: Depot): string[] {
  const { components, tiles: lost } = castOff(whole, objects);
  return [...components.map((c) => objectOf(objects, c.id).name), ...(lost ? [tiles(lost)] : [])];
}
