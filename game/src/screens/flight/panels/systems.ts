import { energyOf, hasAction, hasSwitch } from "../../../sim/live";
import type { CatalogFile } from "../../../sim/objects";
import { t } from "../../../text";
import { el } from "../../../ui";
import { energyCells, kindsOf } from "../../controls/meters";
import type { Helm } from "../helm";
import { system } from "./system";
import { weapon } from "./weapon";

/** Bottom of the screen: the energy left, then one sign for each kind of machine, by family, then those that act on their cards. */
export function systemsPanel(helm: Helm, families: CatalogFile["families"]) {
  const { live } = helm, order = Object.keys(families), reserve = energyCells(), left = el("b");
  const machines = live.machines.filter(hasSwitch).sort((a, b) => order.indexOf(a.object.family) - order.indexOf(b.object.family));
  const systems = kindsOf(machines.filter((m) => !hasAction(m))).map((kind) => system(helm, kind));
  const weapons = machines.filter(hasAction).map((m) => weapon(helm, m));
  const energy = el("div", { className: "reserve" }, reserve.root, left);
  return {
    root: el("footer", { className: "systems" }, energy,
      el("ul", { className: "line" }, ...systems.map((s) => s.root)), el("ul", { className: "weapons" }, ...weapons.map((w) => w.root))),
    update() {
      const { given, used } = energyOf(live);
      reserve.set(given - used, given);
      left.textContent = `${given - used}/${given}`;
      energy.title = t("Energy: {count} left of {all}", { count: given - used, all: given });
      for (const part of [...systems, ...weapons]) part.update();
    },
  };
}
