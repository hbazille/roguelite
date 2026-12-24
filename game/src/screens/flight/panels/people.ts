import { cargoOf, isAlive, isSpare, ITEMS, slotsOf, stockOf, store } from "../../../sim/live";
import { el } from "../../../ui";
import type { Helm } from "../helm";

/** Top of the left side: the crew. A click chooses someone, then a click on the ship sends them there. */
export function people(helm: Helm) {
  const rows = helm.live.crew.map((member) => {
    const bar = el("i"), task = el("small");
    const root = el("button", { className: "member", onclick: () => helm.choose(member) }, el("b", {}, member.name), task, el("u", {}, bar));
    return { member, bar, task, root };
  });
  return {
    root: el("section", { className: "crew", hidden: !rows.length }, el("h2", {}, "Crew"), el("div", { className: "members" }, ...rows.map((r) => r.root))),
    update() {
      for (const { member, bar, task, root } of rows) {
        const { health, task: now } = member.state;
        bar.style.width = `${health}%`;
        bar.className = health < 35 ? "low" : "";
        task.textContent = now;
        root.disabled = !isAlive(member);
        root.setAttribute("aria-pressed", String(helm.member === member));
      }
    },
  };
}

/** What the ship keeps: a counter for each item, and the slots taken. `canFill`: a click adds a lot. */
export function hold(helm: Helm, canFill: boolean) {
  const { live } = helm, slots = el("small");
  const counters = ITEMS.map(({ id, name, perSlot }) => {
    const count = el("b"), lot = perSlot ?? 10;
    const add = () => helm.say(store(live, id, lot) ? "The storage is full" : undefined);
    return { id, count, root: el("button", { disabled: !canFill, title: canFill ? `Add ${lot}` : "", onclick: add }, name, " ", count) };
  });
  const spares = el("small");
  return {
    root: el("section", { className: "hold" }, el("h2", {}, "Hold ", slots), el("div", { className: "counters" }, ...counters.map((c) => c.root)), spares),
    update() {
      const { used, all } = slotsOf(live);
      slots.textContent = `${used} of ${all} slots`;
      const kept = Object.entries(cargoOf(live)).reduce((sum, [id, count]) => sum + (isSpare(id) ? count : 0), 0);
      spares.textContent = kept ? `Spare components: ${kept}` : "";
      for (const { id, count } of counters) count.textContent = String(stockOf(live, id));
    },
  };
}
