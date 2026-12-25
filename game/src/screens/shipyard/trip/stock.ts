import { isSpare, ITEMS } from "../../../sim/live";
import { objectOf } from "../../../sim/objects";
import { t } from "../../../text";
import { el, press, replace } from "../../../ui";
import type { Picture } from "../../controls/controls";
import { named } from "../../controls/facts";
import { scaleFor } from "../../controls/objectCard";
import { painter } from "../../controls/painter";
import { sign } from "../../controls/signs";
import { type Carry, partCard } from "../panels/partCard";
import type { Depot } from "./depot";

function loseButton(what: string, title: string, sign: string, run: () => void) {
  const button = el("button", { className: "lose", title, onclick: run }, sign);
  button.setAttribute("aria-label", t("Throw away {name}", { name: what }));
  return button;
}

/** A counter for each item of the storage. */
export function countersPart(depot: Depot) {
  const rows = ITEMS.map(({ id, name, perSlot }) => {
    const count = el("b"), lose = perSlot && loseButton(name.toLowerCase(), t("Throw away {name}", { name: perSlot }), "−", () => depot.throw(id, perSlot));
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

/** The spare components of the storage, to build with. Nothing without any. */
export function sparesPart(depot: Depot, shown: { picture: Picture; carry: Carry }) {
  const { editor } = depot, root = el("section"), paint = painter(root);

  function mark() {
    for (const card of root.querySelectorAll<HTMLElement>(".card")) press(card, card.dataset.id === editor.held?.id);
  }

  return {
    root,
    update() {
      const own = Object.entries(depot.hold).filter(([id, count]) => isSpare(id) && count > 0), parts = own.map(([id]) => editor.object({ id }));
      void paint(JSON.stringify(own), parts, () => {
        const cards = own.map(([id, count]) => {
          const object = objectOf(editor.objects, id), label = `${named(object)}${count > 1 ? ` ×${count}` : ""}`;
          return el("div", { className: "spare" }, partCard(editor, object, label, scaleFor(parts), shown),
            loseButton(named(object), t("Throw away"), "×", () => depot.throw(id, 1)));
        });
        replace(root, cards.length ? [el("h3", {}, t("Components")), el("div", { className: "cards" }, ...cards)] : []);
        mark();
      });
      mark();
    },
  };
}
