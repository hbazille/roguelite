import { isSwitchedOn, type Machine, specNow, statusOf, stepUp } from "../../../sim/live";
import { t } from "../../../text";
import { el, press } from "../../../ui";
import { disc, energyCells } from "../../controls/meters";
import type { Helm } from "../helm";

/**
 * One sign at the bottom, for a machine or for all those of one kind: the energy they take, and their switch. A click raises the energy by one step,
 * or cuts it when it cannot go higher. Made once, then updated: a click is never lost.
 */
export function system(helm: Helm, machines: Machine[]) {
  const { live } = helm, [first] = machines as [Machine], { object, spec } = first;
  const sum = (of: (machine: Machine) => number) => machines.reduce((all, m) => all + of(m), 0);
  const needs = sum((m) => m.spec.needs ?? 0), bar = energyCells(), gives = el("b"), word = el("small"), sign = disc(live, machines);
  const turn = (machine: Machine, on: boolean) => helm.order({ do: "switch", machine: machine.index, on });
  const click = () => {
    const wanted = stepUp(live, machines), running = machines.filter((m) => isSwitchedOn(live, m));
    for (const machine of running) if (!wanted.includes(machine)) turn(machine, false);
    for (const machine of wanted) turn(machine, true);
    // Nothing can run: the player reads why.
    if (!wanted.length && !running.length) turn(first, true);
  };
  const toggle = el("button", { className: "switch", onclick: click }, sign.root, word);
  toggle.setAttribute("aria-label", t("Energy of {name}", { name: object.name }));
  const root = el("li", { className: "system" }, spec.gives ? gives : bar.root, toggle);
  root.dataset.component = object.component;
  root.onpointerenter = () => { helm.pointed = machines; };
  root.onpointerleave = () => { helm.pointed = []; };
  return {
    root,
    update() {
      const isOn = machines.some((m) => isSwitchedOn(live, m)), taken = sum((m) => m.state.powered ? m.spec.needs ?? 0 : 0);
      root.classList.toggle("off", !isOn);
      root.classList.toggle("selected", machines.some((m) => m === helm.machine));
      bar.set(taken, needs);
      gives.textContent = `+${sum((m) => specNow(m).gives ?? 0)}`;
      word.textContent = isOn ? t("On") : t("Off");
      toggle.title = t("{name}: {text}", { name: object.name, text: machines.length > 1
        ? t("{taken} of {needs} energy. Click for more, then to start again from none", { taken, needs })
        : `${t(statusOf(live, first))}. ${isOn ? t("Click to switch it off") : t("Click to switch it on")}` });
      press(toggle, isOn);
      sign.update();
    },
  };
}
