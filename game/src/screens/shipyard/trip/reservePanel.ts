import { objectOf } from "../../../sim/objects";
import { isFull, RESERVE_SIZE, surplusOf } from "../../../sim/run";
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
 * many there are. When there is no more room, each one can also be left behind.
 */
export function reservePanel(depot: Depot, picture: Picture) {
  const { root, body, open } = dialogWindow("reserve", t("Reserve")), cards = el("div", { className: "machines" }), paint = painter(root);
  const extra = el("p", { className: "extra" });
  const count = el("b", { className: "count" }), button = el("button", { className: "plain open-reserve", onclick: open }, t("Reserve"), count);
  const about = t("The components that are not on your ship: {count} at most. They follow you at each jump.", { count: RESERVE_SIZE });
  body.append(el("p", {}, about), extra, cards);

  function leaveButton(id: string, name: string) {
    const button = el("button", { className: "plain", onclick: () => depot.abandon(id) }, t("Leave behind"));
    button.setAttribute("aria-label", t("Leave behind {name}", { name }));
    return button;
  }

  function card(id: string, left: number, canLeave: boolean) {
    const object = objectOf(depot.editor.objects, id), name = named(object);
    const place = el("button", { className: "trial", onclick: () => { root.close(); depot.editor.hold(id); } }, t("Place"));
    place.setAttribute("aria-label", t("Place {name}", { name }));
    return el("article", { className: "about" }, ...aboutObject(object, picture),
      el("div", { className: "acts" }, place, ...(canLeave ? [leaveButton(id, name)] : [])),
      ...(left > 1 ? [el("b", { className: "times" }, `×${left}`)] : []));
  }

  const own = () => Object.entries(depot.reserve).filter(([, left]) => left > 0);
  return {
    root, button,
    update() {
      const parts = own(), objects = parts.map(([id]) => objectOf(depot.editor.objects, id));
      button.hidden = !parts.length;
      const over = surplusOf(depot.reserve), full = isFull(depot.reserve);
      count.textContent = `${parts.reduce((sum, [, left]) => sum + left, 0)}/${RESERVE_SIZE}`;
      count.classList.toggle("over", !!over);
      extra.hidden = !full;
      extra.classList.toggle("over", !!over);
      extra.textContent = over ? t("{count} too many to jump: place some on the ship, or leave them behind for good.", { count: over })
        : t("The reserve is full. To make room, place a component on the ship, or leave one behind for good.");
      if (!parts.length) root.close();
      void paint(JSON.stringify([parts, full]), objects, () => replace(cards, parts.map(([id, left]) => card(id, left, full))));
    },
  };
}
