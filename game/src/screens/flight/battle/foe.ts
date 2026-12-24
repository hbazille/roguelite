import type { Battle } from "../../../sim/battle";
import { airOf, dronesOf, hackReach, jumpIn, shieldOf, Sight, sightOf, totalOf } from "../../../sim/live";
import { el } from "../../../ui";
import { gauge } from "../../controls/controls";
import { type Fact, list, percent } from "../../controls/facts";

const SEEN: Record<Sight, string> = {
  [Sight.Outside]: "The hull only", [Sight.Places]: "Places of machines", [Sight.Natures]: "Machines", [Sight.Inside]: "Inside", [Sight.States]: "Everything",
};

/** What the player knows of the enemy ship. */
export function foePanel(battle: Battle) {
  const [{ live: own }, { live }] = battle.fighters, shield = gauge("Shield", "charge"), tiles = gauge("Tiles", "structure"), facts = el("div");
  return {
    root: el("section", { className: "plate foe" }, el("h2", {}, "Enemy"), shield.root, tiles.root, facts),
    update() {
      const { level, full } = shieldOf(live), all = [...live.tiles.values()], reach = hackReach(live, totalOf(own, "hacks")), sight = sightOf(own);
      shield.set(level, full);
      tiles.set(all.filter((t) => t.state.structure > 0).length, all.length);
      const hacking = !reach ? "No" : reach === 1 ? "Doors" : `−${reach - 1} levels`;
      const lines: Fact[] = [["Sensors", SEEN[sight]], ["Drones", String(dronesOf(live).all)], ["Hacking", hacking]];
      if (sight >= Sight.Inside) lines.push(["Oxygen", percent(airOf(live))]);
      const leaves = jumpIn(live);
      if (leaves !== undefined) lines.push(["Jumps away in", `${Math.ceil(leaves)} s`]);
      facts.replaceChildren(list(lines));
    },
  };
}
