import { ITEMS, slotsOf, stockOf, store } from "../../../sim/live";
import { t } from "../../../text";
import { el } from "../../../ui";
import { sign } from "../../controls/signs";
import type { Helm } from "../helm";

/** What the ship keeps: a counter for each item, and the slots taken, after those that take some. `canFill`: a click adds a lot. */
export function hold(helm: Helm, canFill: boolean) {
  const { live } = helm, slots = el("b");
  const counters = ITEMS.map(({ id, name, perSlot }) => {
    const count = el("b"), lot = perSlot ?? 10;
    const add = () => helm.say(store(live, id, lot) ? t("The storage is full") : undefined);
    const options = { className: "chip", disabled: !canFill, title: canFill ? t("{name}: add {count}", { name, count: lot }) : name, onclick: add };
    const root = el("button", options, sign(id), count);
    root.dataset.item = id;
    return { id, count, root, isStored: !!perSlot };
  });
  const storage = el("span", { className: "chip slots", title: t("Slots taken in the storages") }, sign("nerve_storage"), slots);
  const rootsOf = (isStored: boolean) => counters.filter((c) => c.isStored === isStored).map((c) => c.root);
  return {
    root: el("div", { className: "hold" }, ...rootsOf(true), storage, ...rootsOf(false)),
    update() {
      const { used, all } = slotsOf(live);
      slots.textContent = `${used}/${all}`;
      for (const { id, count } of counters) count.textContent = String(stockOf(live, id));
    },
  };
}
