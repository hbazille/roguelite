import { slotsFor } from "../../../sim/live";
import { castOff, PRICES, slotsOn } from "../../../sim/run";
import { objectOf, TIERS } from "../../../sim/objects";
import { setHull, type Ship } from "../../../sim/ship";
import { el } from "../../../ui";
import { type Picture, tierPicker } from "../../controls/controls";
import type { Carry } from "../panels/partCard";
import type { Depot } from "./depot";
import { spoilsPart } from "./spoils";
import { countersPart, dockPart, sparesPart } from "./stock";

/** Left side during a run: what was found on the enemy, what the storage holds, and what can be built with its scrap. */
export function storagePanel(depot: Depot, shown: { picture: Picture; carry: Carry }) {
  const { editor } = depot, slots = el("small"), prices = el("p"), left = el("p", { className: "left" }), hull = hullPicker(depot);
  const parts = [spoilsPart(depot, shown.picture), dockPart(depot, shown), countersPart(depot), sparesPart(depot, shown)];
  return {
    root: el("aside", { className: "plate parts-panel stock" },
      el("header", {}, el("h2", {}, "Storage"), slots), el("div", { className: "scroll" }, ...parts.map((p) => p.root)),
      left, prices, el("footer", {}, el("h2", {}, "Hull"), hull.root)),
    update() {
      const { whole, objects } = editor, lost = leftBehind(depot);
      for (const part of [...parts, hull]) part.update();
      slots.textContent = `${slotsFor(depot.hold)} of ${slotsOn(whole, objects)} slots`;
      prices.textContent = pricesFor(whole);
      left.hidden = !lost.length || !!editor.held?.from;
      left.textContent = `Not held to the bridge, left behind by the jump: ${lost.join(", ")}`;
    },
  };
}

/** The tiers of the hull: it never goes back down. */
function hullPicker(depot: Depot) {
  const { editor } = depot;
  const { root, update } = tierPicker((tier) => `Hull of tier ${tier}`, () => editor.ship.hull, (tier) => editor.setHull(tier));
  const buttons = [...root.querySelectorAll("button")];
  return {
    root,
    update() {
      const { whole } = editor;
      update();
      TIERS.forEach((tier, i) => { buttons[i]!.disabled = tier < depot.before.hull || tier !== whole.hull && !!depot.whyNotBuild(setHull(whole, tier)); });
    },
  };
}

function pricesFor({ hull }: Ship) {
  const next = PRICES.hull[hull], better = next ? `, hull T${hull + 1} ${next}` : "";
  return `In scrap: floor ${PRICES.tile}, wall ${PRICES.wall} and door ${PRICES.door} per tier${better}`;
}

/** What the jump would leave behind, in words. */
function leftBehind({ editor: { whole, objects } }: Depot): string[] {
  const { components, tiles } = castOff(whole, objects);
  return [...components.map((c) => objectOf(objects, c.id).name), ...(tiles ? [`${tiles} tiles`] : [])];
}
