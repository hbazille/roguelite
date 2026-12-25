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
 * The reserve, in the middle of the screen: the components bought here or fallen with their floor, which wait to be placed. `button` opens it,
 * and says how many there are. `depart`: leaves without them.
 */
export function reservePanel(depot: Depot, picture: Picture, depart: () => void) {
  const { root, body, open } = dialogWindow("reserve", t("Reserve")), cards = el("div", { className: "machines" }), paint = painter(root);
  const count = el("b", { className: "count" }), button = el("button", { className: "plain open-reserve", onclick: () => show() }, t("Reserve"), count);
  const leave = el("button", { className: "plain", onclick: () => { root.close(); depart(); } }, t("Jump without them"));
  body.append(el("p", {}, t("They take no room in the storage. What is still here is lost at the jump.")), cards, el("footer", {}, leave));

  /** `isLeaving`: the player wanted to jump, and may have forgotten them. */
  function show(isLeaving = false) {
    leave.hidden = !isLeaving;
    open();
  }

  function card(id: string, left: number) {
    const object = objectOf(depot.editor.objects, id), name = named(object);
    const place = el("button", { className: "trial", onclick: () => { root.close(); depot.editor.hold(id); } }, t("Place"));
    const store = el("button", { className: "plain", title: t("Keep it in a free slot of the storage"), onclick: () => depot.stow(id) }, t("Store"));
    place.setAttribute("aria-label", t("Place {name}", { name }));
    store.setAttribute("aria-label", t("Store {name}", { name }));
    return el("article", { className: "about" }, ...aboutObject(object, picture), el("div", { className: "acts" }, place, store),
      ...(left > 1 ? [el("b", { className: "times" }, `×${left}`)] : []));
  }

  const own = () => Object.entries(depot.reserve).filter(([, left]) => left > 0);
  return {
    root, button, show,
    hasAny: () => own().length > 0,
    update() {
      const parts = own(), objects = parts.map(([id]) => objectOf(depot.editor.objects, id));
      button.hidden = !parts.length;
      count.textContent = String(parts.reduce((sum, [, left]) => sum + left, 0));
      if (!parts.length) root.close();
      void paint(JSON.stringify(parts), objects, () => replace(cards, parts.map(([id, left]) => card(id, left))));
    },
  };
}
