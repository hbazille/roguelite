import { hasAction, hasSwitch, isReady, isSwitchedOn, type Machine, statusOf, stockOf } from "../../../sim/live";
import { actionOf, isStorage } from "../../../sim/objects";
import { el, press } from "../../../ui";
import { tierBadge } from "../../controls/controls";
import { icon } from "../../controls/icons";
import type { Helm } from "../helm";

/** One machine in the list: its switch, its structure, and its action. Made once, then updated: a click is never lost. */
export function unit(helm: Helm, machine: Machine) {
  const { live } = helm, { object, spec, index, state, placed } = machine, action = actionOf(object) ?? "act";
  const power = el("button", { className: "power", onclick: () => helm.order({ do: "switch", machine: index, on: !isSwitchedOn(live, machine) }) },
    icon("power"), spec.gives ? `+${spec.gives}` : String(spec.needs ?? ""));
  power.setAttribute("aria-label", `Energy of ${object.name}`);
  const says = el("small"), bar = el("i"), points = el("b");
  const name = el("button", { className: "name", onclick: () => { helm.selected = machine.tiles[0]?.position ?? placed.position; } },
    el("span", {}, object.name, " ", tierBadge(object.tier)), says, el("u", {}, bar), points);
  const charge = el("i"), label = el("span", {}, action[0]!.toUpperCase() + action.slice(1));
  const act = el("button", { className: "act", onclick: () => helm.order({ do: "act", machine: index }) }, charge, label);
  const auto = el("button", { className: "auto", title: "Acts by itself as soon as it is ready",
    onclick: () => helm.order({ do: "auto", machine: index, on: !state.auto }) }, "Auto");
  const acts = hasAction(machine) ? [el("div", { className: "acts" }, act, auto)] : [];
  const root = el("li", { className: "unit" }, hasSwitch(machine) ? power : el("span"), name, ...acts);

  return {
    root,
    update() {
      const status = statusOf(live, machine), left = state.structure / spec.structure;
      root.className = `unit ${status.replace(" ", "-")}`;
      root.classList.toggle("selected", helm.machine === machine);
      press(power, isSwitchedOn(live, machine));
      says.textContent = status === "running" && isStorage(object) ? `${state.items.length} of ${object.levels} slots` : status;
      if (state.ionized.length && status === "running") says.textContent = `ionized: ${state.ionized.length} level off`;
      bar.style.width = `${left * 100}%`;
      bar.className = left < .35 ? "low" : "";
      points.textContent = `${Math.ceil(state.structure)}/${spec.structure}`;
      if (!hasAction(machine)) return;
      charge.style.width = `${state.charge / spec.reload! * 100}%`;
      act.disabled = !isReady(machine) || !!spec.ammo && !stockOf(live, spec.ammo);
      press(auto, state.auto);
    },
  };
}
