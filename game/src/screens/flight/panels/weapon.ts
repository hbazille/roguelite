import { needsAim } from "../../../sim/battle";
import { type Machine, whyIdle } from "../../../sim/live";
import { actionOf } from "../../../sim/objects";
import { el, press } from "../../../ui";
import { icon } from "../../controls/icons";
import type { Helm } from "../helm";
import { system } from "./system";

/** A machine that acts, on a card: its switch on the left, then its name with its charge, and one button for each thing that the player can do. */
export function weapon(helm: Helm, machine: Machine) {
  const { live, battle } = helm, { object, spec, index, state } = machine, own = system(helm, [machine]), action = actionOf(object) ?? "act";
  const verb = action[0]!.toUpperCase() + action.slice(1), charge = el("i");
  const aim = el("button", { className: "aim-at", onclick: () => helm.aim(machine) }, icon("target"));
  aim.setAttribute("aria-label", `Aim ${object.name}`);
  const now = el("button", { className: "now", onclick: () => helm.order({ do: "act", machine: index }) }, verb);
  now.setAttribute("aria-label", `${verb} ${object.name}`);
  const auto = el("button", { className: "auto", onclick: () => helm.order({ do: "auto", machine: index, on: !state.auto }) }, "Auto");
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
      now.title = refused ?? `${verb} once, now`;
      auto.title = `${verb} by itself, each time it is ready${state.auto ? `. Click to stop, and choose the moment with ${verb}` : ""}`;
      aim.title = isAiming ? "Click a tile of the enemy. Click here to give up" : hasTarget ? "Choose another target" : "Choose a target";
      press(aim, isAiming);
      press(auto, state.auto);
    },
  };
}
