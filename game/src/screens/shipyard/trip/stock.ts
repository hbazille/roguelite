import { isSpare, ITEMS } from "../../../sim/live";
import { objectOf } from "../../../sim/objects";
import { el, press, replace } from "../../../ui";
import type { Picture } from "../../controls/controls";
import { named } from "../../controls/facts";
import { painter } from "../../controls/painter";
import { type Carry, partCard, scaleFor } from "../panels/partCard";
import type { Depot } from "./depot";

function loseButton(what: string, title: string, sign: string, run: () => void) {
  const button = el("button", { className: "lose", title, onclick: run }, sign);
  button.setAttribute("aria-label", `Throw away ${what}`);
  return button;
}

/** A counter for each item of the storage. */
export function countersPart(depot: Depot) {
  const rows = ITEMS.map(({ id, name, perSlot }) => {
    const count = el("b"), lose = perSlot && loseButton(name.toLowerCase(), `Throw away ${perSlot}`, "−", () => depot.throw(id, perSlot));
    return { id, count, lose, root: el("div", {}, name, count, ...(lose ? [lose] : [])) };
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

/** The spare components of the storage, to build with. */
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
          return el("div", { className: "spare" },
            partCard(editor, object, label, scaleFor(parts), shown), loseButton(named(object), "Throw away", "×", () => depot.throw(id, 1)));
        });
        replace(root, cards.length ? [el("h3", {}, "Components"), el("div", { className: "cards" }, ...cards)] : []);
        mark();
      });
      mark();
    },
  };
}
