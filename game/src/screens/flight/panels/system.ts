import { needsAim } from "../../../sim/battle";
import { isSwitchedOn, type Machine, statusOf, whyIdle } from "../../../sim/live";
import { actionOf } from "../../../sim/objects";
import { el, press } from "../../../ui";
import { icon } from "../../controls/icons";
import { cells, disc } from "../../controls/meters";
import type { Helm } from "../helm";

/** One machine at the bottom: the energy it takes, and its switch, with its sign and what it says. Made once, then updated: a click is never lost. */
export function system(helm: Helm, machine: Machine) {
  const { live } = helm, { object, spec, index } = machine, needs = cells("energy", true), sign = disc(live, machine), word = el("small");
  const toggle = el("button", { className: "switch", onclick: () => helm.order({ do: "switch", machine: index, on: !isSwitchedOn(live, machine) }) },
    sign.root, word);
  toggle.setAttribute("aria-label", `Energy of ${object.name}`);
  needs.root.style.height = `${(spec.needs ?? 0) * 7}px`;
  const root = el("li", { className: "system" }, spec.gives ? el("b", {}, `+${spec.gives}`) : needs.root, toggle);
  root.onpointerenter = () => { helm.pointed = machine.tiles[0]?.position ?? machine.placed.position; };
  root.onpointerleave = () => { helm.pointed = undefined; };
  return {
    root,
    update() {
      const isOn = isSwitchedOn(live, machine);
      root.classList.toggle("off", !isOn);
      root.classList.toggle("selected", helm.machine === machine);
      needs.set(machine.state.powered ? 1 : 0, 1);
      needs.root.style.setProperty("--cells", String(spec.needs ?? 1));
      word.textContent = isOn ? "On" : "Off";
      toggle.title = `${object.name}: ${statusOf(live, machine)}. Click to switch it ${isOn ? "off" : "on"}`;
      press(toggle, isOn);
      sign.update();
    },
  };
}

/** A machine that acts, on a card: its switch on the left, then its name with its charge, and one button for each thing that the player can do. */
export function weapon(helm: Helm, machine: Machine) {
  const { live, battle } = helm, { object, spec, index, state } = machine, own = system(helm, machine), action = actionOf(object) ?? "act";
  const verb = action[0]!.toUpperCase() + action.slice(1), charge = el("i");
  const aim = el("button", { className: "aim-at", onclick: () => helm.aim(machine) }, icon("target"), "Aim");
  aim.setAttribute("aria-label", `Aim ${object.name}`);
  const now = el("button", { className: "now", onclick: () => helm.order({ do: "act", machine: index }) }, verb);
  now.setAttribute("aria-label", `${verb} ${object.name}`);
  const auto = el("button", { className: "auto", title: "Acts by itself as soon as it is ready",
    onclick: () => helm.order({ do: "auto", machine: index, on: !state.auto }) }, "Auto");
  own.root.classList.add("weapon");
  own.root.append(el("div", { className: "gun" }, el("b", {}, object.name), el("u", {}, charge),
    el("div", { className: "row" }, ...(battle && needsAim(machine) ? [aim] : []), now, auto)));
  return {
    root: own.root,
    update() {
      own.update();
      const refused = whyIdle(live, machine), hasTarget = !!battle?.fighters[0].aims.has(index), isAiming = helm.aiming.weapon === machine;
      charge.style.width = `${state.charge / spec.reload! * 100}%`;
      own.root.classList.toggle("ready", !refused);
      own.root.classList.toggle("aimed", hasTarget);
      now.disabled = !!refused;
      now.title = refused ?? `${verb} now`;
      aim.title = isAiming ? "Click a tile of the enemy. Click here to give up" : hasTarget ? "Choose another target" : "Choose a target";
      press(aim, isAiming);
      press(auto, state.auto);
    },
  };
}
