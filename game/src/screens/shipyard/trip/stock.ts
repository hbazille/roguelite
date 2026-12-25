import { type Cargo, isSpare, ITEMS } from "../../../sim/live";
import { objectOf } from "../../../sim/objects";
import { t } from "../../../text";
import { el, press, replace } from "../../../ui";
import type { Picture } from "../../controls/controls";
import { named } from "../../controls/facts";
import { scaleFor } from "../../controls/objectCard";
import { painter } from "../../controls/painter";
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

type Shown = { picture: Picture; carry: Carry };

/** The spare components of the storage, to build with. */
export const sparesPart = (depot: Depot, shown: Shown) => cardsPart(depot, shown, {
  title: t("Components"), stock: () => depot.hold, button: (id, name) => loseButton(name, t("Throw away"), "×", () => depot.throw(id, 1)),
});

/** What was bought, or taken and recovered when the storage was full: it waits to be placed, without taking any room. */
export const dockPart = (depot: Depot, shown: Shown) => cardsPart(depot, shown, {
  title: t("On the dock"), note: t("Place them now: what is left here is lost at the jump"), stock: () => depot.dock,
  button(id, name) {
    const button = el("button", { className: "plain stow", title: t("Keep it in a free slot of the storage"), onclick: () => depot.stow(id) }, t("Store"));
    button.setAttribute("aria-label", t("Store {name}", { name }));
    return button;
  },
});

interface Cards {
  title: string;
  note?: string;
  stock: () => Cargo;
  /** What else can be done with a component. */
  button: (id: string, name: string) => HTMLElement;
}

/** Components to take in hand, on cards. Nothing without any. */
function cardsPart(depot: Depot, shown: Shown, { title, note, stock, button }: Cards) {
  const { editor } = depot, root = el("section"), paint = painter(root);

  function mark() {
    for (const card of root.querySelectorAll<HTMLElement>(".card")) press(card, card.dataset.id === editor.held?.id);
  }

  return {
    root,
    update() {
      const own = Object.entries(stock()).filter(([id, count]) => isSpare(id) && count > 0), parts = own.map(([id]) => editor.object({ id }));
      void paint(JSON.stringify(own), parts, () => {
        const cards = own.map(([id, count]) => {
          const object = objectOf(editor.objects, id), label = `${named(object)}${count > 1 ? ` ×${count}` : ""}`;
          return el("div", { className: "spare" },
            partCard(editor, object, label, scaleFor(parts), shown), button(id, named(object)));
        });
        const about = note ? [el("p", {}, note)] : [];
        replace(root, cards.length ? [el("h3", {}, title), ...about, el("div", { className: "cards" }, ...cards)] : []);
        mark();
      });
      mark();
    },
  };
}
