import { needsAim } from "../../../sim/battle";
import { hasSwitch, isSwitchedOn, type Machine, statusOf, whyIdle } from "../../../sim/live";
import { actionOf } from "../../../sim/objects";
import { el, press } from "../../../ui";
import { icon } from "../../controls/icons";
import { cells, disc } from "../../controls/meters";
import type { Helm } from "../helm";

/** One machine at the bottom: its sign, that switches it on or off, and the energy it takes. Made once, then updated: a click is never lost. */
export function system(helm: Helm, machine: Machine) {
  const { live } = helm, { object, spec, index } = machine, needs = cells("energy", true);
  const sign = disc(live, machine, { onclick: () => {
    if (hasSwitch(machine)) helm.order({ do: "switch", machine: index, on: !isSwitchedOn(live, machine) });
  } });
  sign.root.setAttribute("aria-label", `Energy of ${object.name}`);
  needs.root.style.height = `${(spec.needs ?? 0) * 7}px`;
  const root = el("li", { className: "system" }, spec.gives ? el("b", {}, `+${spec.gives}`) : needs.root, sign.root);
  root.onpointerenter = () => { helm.pointed = machine.tiles[0]?.position ?? machine.placed.position; };
  root.onpointerleave = () => { helm.pointed = undefined; };
  return {
    root,
    update() {
      root.classList.toggle("off", !isSwitchedOn(live, machine));
      root.classList.toggle("selected", helm.machine === machine);
      needs.set(machine.state.powered ? 1 : 0, 1);
      needs.root.style.setProperty("--cells", String(spec.needs ?? 1));
      sign.update();
    },
  };
}

/** A machine that acts, on a card: its name chooses a target, or acts when it has nothing to aim at. */
export function weapon(helm: Helm, machine: Machine) {
  const { live, battle } = helm, { object, spec, index, state } = machine, own = system(helm, machine), action = actionOf(object) ?? "act";
  const canAim = !!battle && needsAim(machine), charge = el("i");
  const verb = action[0]!.toUpperCase() + action.slice(1);
  const act = () => helm.order({ do: "act", machine: index });
  const main = el("button", { className: "main", onclick: canAim ? () => helm.aim(machine) : act }, el("span", {}, object.name), el("u", {}, charge));
  main.setAttribute("aria-label", `${canAim ? "Aim" : verb} ${object.name}`);
  const now = el("button", { className: "now", onclick: act }, icon("target"));
  now.setAttribute("aria-label", `${verb} ${object.name}`);
  const auto = el("button", { className: "auto", title: "Acts by itself as soon as it is ready",
    onclick: () => helm.order({ do: "auto", machine: index, on: !state.auto }) }, "Auto");
  own.root.classList.add("weapon");
  own.root.append(main, el("div", { className: "row" }, auto, ...(canAim ? [now] : [])));
  return {
    root: own.root,
    update() {
      own.update();
      const refused = whyIdle(live, machine);
      charge.style.width = `${state.charge / spec.reload! * 100}%`;
      own.root.classList.toggle("ready", !refused);
      own.root.classList.toggle("aimed", !!battle?.fighters[0].aims.has(index));
      now.disabled = !!refused;
      now.title = refused ?? `${verb} now`;
      main.title = canAim ? "Choose a target" : refused ?? "";
      if (!canAim) main.disabled = !!refused;
      press(main, helm.aiming.weapon === machine);
      press(auto, state.auto);
      own.root.title = statusOf(live, machine);
    },
  };
}
