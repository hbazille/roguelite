import { statusOf } from "../../../sim/live";
import { key } from "../../../sim/ship";
import { el } from "../../../ui";
import { gauge, tierBadge } from "../../controls/controls";
import { type Fact, factsOf, list, percent } from "../../controls/facts";
import type { Helm } from "../helm";

/** Over the view: the machine whose sign is under the cursor, or the tile that is selected and the machine on it. */
export function inspector(helm: Helm) {
  const body = el("div", { className: "body" }), root = el("aside", { className: "plate inspector" }, body);
  const own = gauge("Machine"), floor = gauge("Tile"), says = el("small"), tile = el("div");
  let drawn: unknown;
  return {
    root,
    update() {
      const { live } = helm, selected = helm.pointed ?? helm.selected, machine = selected && helm.machineOn(selected);
      root.hidden = !selected;
      if (!selected) return;
      if (drawn !== (machine ?? "tile")) {
        drawn = machine ?? "tile";
        const about = machine ? [el("div", { className: "line" }, tierBadge(machine.object.tier), says), own.root] : [];
        body.replaceChildren(el("h2", {}, machine?.object.name ?? "Floor"), ...about, floor.root, tile, ...(machine ? [list(factsOf(machine.object))] : []));
      }
      if (machine) {
        says.textContent = statusOf(live, machine);
        own.set(machine.state.structure, machine.spec.structure);
      }
      const now = live.tiles.get(key(...selected));
      floor.root.hidden = !now;
      if (!now) return tile.replaceChildren(el("small", {}, "In space"));
      floor.set(now.state.structure, now.max);
      const facts: Fact[] = [["Oxygen", percent(now.state.air)]];
      if (now.state.fire) facts.push(["Fire", percent(now.state.fire)]);
      if (now.state.breached) facts.push(["Breach", "Leaks air"]);
      if (!now.state.structure) facts.push(["Tile", "Lost"]);
      else if (!now.state.linked) facts.push(["Tile", "Cut off"]);
      return tile.replaceChildren(list(facts));
    },
  };
}
