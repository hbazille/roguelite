import type { Battle } from "../../../sim/battle";
import { airOf, dronesOf, hackReach, jumpIn, shieldOf, Sight, sightOf, totalOf } from "../../../sim/live";
import { isStorage } from "../../../sim/objects";
import { el } from "../../../ui";
import { percent } from "../../controls/facts";
import { cells, chip, disc, kindsOf, pips } from "../../controls/meters";
import type { Aiming } from "../aiming";

const SEEN: Record<Sight, string> = {
  [Sight.Outside]: "places", [Sight.Machines]: "machines", [Sight.Inside]: "inside", [Sight.Actions]: "actions", [Sight.States]: "everything",
};

/** The enemy in its own frame: its hull and shield, the ship in `scope`, and what the player knows of it. `aim`: over the ship, while a target is chosen. */
export function foePanel(battle: Battle, aiming: Aiming, aim: HTMLElement) {
  const [{ live: own }, { live }] = battle.fighters, all = [...live.tiles.values()], sees = (sight: Sight) => sightOf(own) >= sight;
  const hull = cells("hull"), shield = pips("Shield"), leaves = el("strong");
  const seen = chip("nerve_sensors", "Seen", "What your sensors show"), hacking = chip("nerve_hacking", "Hacking", "What your hacking stations can enter");
  const drones = chip("drone", "Drones", "Those that guard it"), air = chip("life_oxygen", "Oxygen");
  const discs = kindsOf(live.machines.filter((m) => !isStorage(m.object))).map((kind) => disc(live, kind, () => sees(Sight.States)));
  const machines = el("div", { className: "discs" }, ...discs.map((d) => d.root)), scope = el("div", { className: "scope" });
  const root = el("section", { className: "plate foe" },
    el("header", {}, el("h2", {}, "Enemy"), hull.root, shield.root), el("div", { className: "sight" }, scope, leaves, aim),
    machines, el("footer", {}, seen.root, drones.root, hacking.root, air.root));
  return {
    scope, root,
    update() {
      root.classList.toggle("aiming", !!aiming.weapon);
      const { level, full } = shieldOf(live), reach = hackReach(live, totalOf(own, "hacks")), jump = jumpIn(live);
      const standing = all.filter((t) => t.state.structure > 0).length;
      hull.set(standing, all.length);
      hull.root.title = `Hull: ${standing} tiles of ${all.length}`;
      shield.set(level, full);
      seen.set(SEEN[sightOf(own)]);
      drones.set(String(dronesOf(live).all));
      hacking.root.hidden = !reach;
      hacking.set(reach === 1 ? "doors" : `−${reach - 1} levels`);
      air.root.hidden = !sees(Sight.Inside);
      air.set(percent(airOf(live)));
      machines.hidden = !sees(Sight.Machines);
      leaves.hidden = jump === undefined;
      leaves.textContent = `Jumps away in ${Math.ceil(jump ?? 0)} s`;
      for (const d of discs) d.update();
    },
  };
}
