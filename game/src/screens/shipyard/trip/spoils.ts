import { objectOf } from "../../../sim/objects";
import { el, replace } from "../../../ui";
import type { Picture } from "../../controls/controls";
import { named } from "../../controls/facts";
import { painter } from "../../controls/painter";
import { scaleFor } from "../panels/partCard";
import type { Depot } from "./depot";

/** What was found on the enemy: its scrap, or one of its components. */
export function spoilsPart(depot: Depot, picture: Picture) {
  const root = el("section"), paint = painter(root);

  return {
    root,
    update() {
      const { spoils, objects } = depot.run, prizes = spoils?.components.map((id) => objectOf(objects, id)) ?? [];
      void paint(JSON.stringify(spoils ?? null), prizes, () => replace(root, !spoils ? [] : [
        el("h3", {}, "On the enemy ship"), el("p", {}, "Take the scrap, or one component"),
        el("button", { className: "plain", onclick: () => depot.claim("scrap") }, `${spoils.scrap} scrap`),
        el("div", { className: "cards" }, ...prizes.map((o) => {
          const button = el("button", { className: "card prize", onclick: () => depot.claim({ component: o.id }) },
            picture(o, scaleFor(prizes)), el("span", {}, named(o)));
          button.setAttribute("aria-label", `Take ${named(o)}`);
          return button;
        })),
      ]));
    },
  };
}
