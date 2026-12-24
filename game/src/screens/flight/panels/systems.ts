import { energyOf, hasAction, hasSwitch } from "../../../sim/live";
import type { CatalogFile } from "../../../sim/objects";
import { el } from "../../../ui";
import { cells } from "../../controls/meters";
import type { Helm } from "../helm";
import { system, weapon } from "./system";

/** Bottom of the screen: the energy left, then the machines by family, then those that act on their cards. */
export function systemsPanel(helm: Helm, families: CatalogFile["families"]) {
  const { live } = helm, order = Object.keys(families), reserve = cells("energy", true), left = el("b");
  const machines = live.machines.filter(hasSwitch).sort((a, b) => order.indexOf(a.object.family) - order.indexOf(b.object.family));
  const systems = machines.filter((m) => !hasAction(m)).map((m) => system(helm, m));
  const weapons = machines.filter(hasAction).map((m) => weapon(helm, m));
  const energy = el("div", { className: "reserve" }, reserve.root, left);
  return {
    root: el("footer", { className: "systems" }, energy,
      el("ul", { className: "line" }, ...systems.map((s) => s.root)), el("ul", { className: "weapons" }, ...weapons.map((w) => w.root))),
    update() {
      const { given, used } = energyOf(live);
      reserve.set(given - used, given);
      left.textContent = `${given - used}/${given}`;
      energy.title = `Energy: ${given - used} left of ${given}`;
      for (const part of [...systems, ...weapons]) part.update();
    },
  };
}
