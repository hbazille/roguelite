import { cargoOf, isSpare, ITEMS, slotsOf, stockOf, store } from "../../../sim/live";
import { t } from "../../../text";
import { el } from "../../../ui";
import { sign } from "../../controls/signs";
import type { Helm } from "../helm";

/** What the ship keeps: a counter for each item, and the slots taken. `canFill`: a click adds a lot. */
export function hold(helm: Helm, canFill: boolean) {
  const { live } = helm, slots = el("b");
  const counters = ITEMS.map(({ id, name, perSlot }) => {
    const count = el("b"), lot = perSlot ?? 10;
    const add = () => helm.say(store(live, id, lot) ? t("The storage is full") : undefined);
    const options = { className: "chip", disabled: !canFill, title: canFill ? t("{name}: add {count}", { name, count: lot }) : name, onclick: add };
    const root = el("button", options, sign(id), count);
    root.dataset.item = id;
    return { id, count, root };
  });
  const storage = el("span", { className: "chip" }, sign("nerve_storage"), slots);
  return {
    root: el("div", { className: "hold" }, ...counters.map((c) => c.root), storage),
    update() {
      const { used, all } = slotsOf(live), spares = Object.entries(cargoOf(live)).reduce((sum, [id, count]) => sum + (isSpare(id) ? count : 0), 0);
      slots.textContent = `${used}/${all}`;
      storage.title = spares ? t("Slots taken in the storages, {count} by spare components", { count: spares }) : t("Slots taken in the storages");
      for (const { id, count } of counters) count.textContent = String(stockOf(live, id));
    },
  };
}
