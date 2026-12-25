import type { ITEMS } from "../../../sim/live";
import { t } from "../../../text";
import { el } from "../../../ui";
import { sign } from "../../controls/signs";
import type { Depot } from "./depot";

function loseButton(name: string, count: number, run: () => void) {
  const button = el("button", { className: "lose", title: t("Throw away {name}", { name: count }), onclick: run }, "−");
  button.setAttribute("aria-label", t("Throw away {name}", { name: name.toLowerCase() }));
  return button;
}

/** A counter for each of these items. Those that take slots can be thrown away, to make room. */
export function counters(depot: Depot, items: typeof ITEMS) {
  const rows = items.map(({ id, name, perSlot }) => {
    const count = el("b"), lose = perSlot && loseButton(name, perSlot, () => depot.throw(id, perSlot));
    const root = el("div", {}, sign(id), name, count, ...(lose ? [lose] : []));
    root.dataset.item = id;
    return { id, count, lose, root };
  });
  return {
    root: el("div", { className: "counters" }, ...rows.map((r) => r.root)),
    update() {
      const { hold } = depot;
      for (const { id, count, lose } of rows) {
        count.textContent = String(hold[id] ?? 0);
        if (lose) lose.disabled = !hold[id];
      }
    },
  };
}
