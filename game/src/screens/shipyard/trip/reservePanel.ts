import { objectOf } from "../../../sim/objects";
import { t } from "../../../text";
import { el, replace } from "../../../ui";
import type { Picture } from "../../controls/controls";
import { named } from "../../controls/facts";
import { aboutObject } from "../../controls/objectCard";
import { painter } from "../../controls/painter";
import type { Depot } from "./depot";
import { dialogWindow } from "./window";

/**
 * The reserve, in the middle of the screen: the components that are not on the ship, and wait to be placed. `button` opens it, and says how
 * many there are.
 */
export function reservePanel(depot: Depot, picture: Picture) {
  const { root, body, open } = dialogWindow("reserve", t("Reserve")), cards = el("div", { className: "machines" }), paint = painter(root);
  const count = el("b", { className: "count" }), button = el("button", { className: "plain open-reserve", onclick: open }, t("Reserve"), count);
  body.append(el("p", {}, t("The components that are not on your ship. They take no room in the storage, and follow you at each jump.")), cards);

  function card(id: string, left: number) {
    const object = objectOf(depot.editor.objects, id), name = named(object);
    const place = el("button", { className: "trial", onclick: () => { root.close(); depot.editor.hold(id); } }, t("Place"));
    place.setAttribute("aria-label", t("Place {name}", { name }));
    return el("article", { className: "about" }, ...aboutObject(object, picture), place,
      ...(left > 1 ? [el("b", { className: "times" }, `×${left}`)] : []));
  }

  const own = () => Object.entries(depot.reserve).filter(([, left]) => left > 0);
  return {
    root, button,
    update() {
      const parts = own(), objects = parts.map(([id]) => objectOf(depot.editor.objects, id));
      button.hidden = !parts.length;
      count.textContent = String(parts.reduce((sum, [, left]) => sum + left, 0));
      if (!parts.length) root.close();
      void paint(JSON.stringify(parts), objects, () => replace(cards, parts.map(([id, left]) => card(id, left))));
    },
  };
}
