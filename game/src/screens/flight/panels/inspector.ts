import { hasSwitch, statusOf } from "../../../sim/live";
import { key } from "../../../sim/ship";
import { t } from "../../../text";
import { el } from "../../../ui";
import { gauge, tierBadge } from "../../controls/controls";
import { boostOf, type Fact, factsOf, list, percent } from "../../controls/facts";
import type { Helm } from "../helm";

/** Over the view: the machine whose sign is under the cursor, or the tile that is selected and the machine on it. */
export function inspector(helm: Helm) {
  const body = el("div", { className: "body" }), root = el("aside", { className: "plate inspector" }, body);
  const own = gauge(t("Machine")), floor = gauge(t("Tile")), says = el("small"), boost = el("small", { className: "boost" }), tile = el("div");
  let drawn: unknown;
  return {
    root,
    update() {
      const { live } = helm, [pointed] = helm.pointed, selected = pointed?.tiles[0]?.position ?? helm.selected;
      const machine = pointed ?? (selected && helm.machineOn(selected));
      root.hidden = !selected;
      if (!selected) return;
      if (drawn !== (machine ?? "tile")) {
        drawn = machine ?? "tile";
        const about = machine ? [el("div", { className: "line" }, tierBadge(machine.object.tier), says), own.root, boost] : [];
        body.replaceChildren(el("h2", {}, machine?.object.name ?? t("Floor")), ...about, floor.root, tile, ...(machine ? [list(factsOf(machine.object))] : []));
      }
      if (machine) {
        const better = hasSwitch(machine) && boostOf(machine.object);
        says.textContent = t(statusOf(live, machine));
        boost.hidden = !better;
        boost.textContent = t("{name}: {text}", { name: machine.state.manned ? t("Crew at work") : t("With someone at work"), text: better || "" });
        boost.classList.toggle("on", machine.state.manned);
        own.set(machine.state.structure, machine.spec.structure);
      }
      const now = live.tiles.get(key(...selected));
      floor.root.hidden = !now;
      if (!now) return tile.replaceChildren(el("small", {}, t("In space")));
      floor.set(now.state.structure, now.max);
      const facts: Fact[] = [[t("Oxygen"), percent(now.state.air)]];
      if (now.state.fire) facts.push([t("Fire"), percent(now.state.fire)]);
      if (now.state.breached) facts.push([t("Breach"), t("Leaks air")]);
      if (!now.state.structure) facts.push([t("Tile"), t("Lost")]);
      else if (!now.state.linked) facts.push([t("Tile"), t("Cut off")]);
      return tile.replaceChildren(list(facts));
    },
  };
}
