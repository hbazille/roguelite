import type { Battle } from "../../../sim/battle";
import { airOf, dronesOf, hackReach, jumpIn, shieldOf, Sight, sightOf, totalOf } from "../../../sim/live";
import { isStorage } from "../../../sim/objects";
import { t } from "../../../text";
import { el } from "../../../ui";
import { percent } from "../../controls/facts";
import { chip, disc, kindsOf, pips } from "../../controls/meters";
import type { Aiming } from "../aiming";

const SEEN: Record<Sight, string> = {
  [Sight.Outside]: t("hull only"), [Sight.Places]: t("places"), [Sight.Machines]: t("machines"), [Sight.Inside]: t("walls"), [Sight.All]: t("everything"),
};

/** The enemy, on the right of the screen: its shield, the ship in `scope`, and what the player knows of it. */
export function foePanel(battle: Battle, aiming: Aiming) {
  const [{ live: own }, { live }] = battle.fighters, sees = (sight: Sight) => sightOf(own) >= sight;
  const shield = pips(t("Shield")), leaves = el("strong");
  const seen = chip("nerve_sensors", t("Seen"), t("What your sensors show"));
  const hacking = chip("nerve_hacking", t("Hacking"), t("What your hacking stations can enter"));
  const drones = chip("drone", t("Drones"), t("Those that guard it")), air = chip("life_oxygen", t("Oxygen"));
  const discs = kindsOf(live.machines.filter((m) => !isStorage(m.object))).map((kind) => disc(live, kind, () => sees(Sight.All)));
  const machines = el("div", { className: "discs" }, ...discs.map((d) => d.root)), scope = el("div", { className: "scope" });
  const root = el("section", { className: "plate foe" },
    el("div", { className: "sight" }, scope, el("header", {}, el("h2", {}, t("Enemy")), shield.root), leaves),
    el("footer", {}, machines, seen.root, drones.root, hacking.root, air.root));
  return {
    scope, root,
    update() {
      root.classList.toggle("aiming", !!aiming.weapon);
      const { level, full } = shieldOf(live), reach = hackReach(live, totalOf(own, "hacks")), jump = jumpIn(live);
      shield.set(level, full);
      seen.set(SEEN[sightOf(own)]);
      drones.set(String(dronesOf(live).all));
      hacking.root.hidden = !reach;
      hacking.set(reach === 1 ? t("doors") : t("−{count} levels", { count: reach - 1 }));
      air.root.hidden = !sees(Sight.All);
      air.set(percent(airOf(live)));
      machines.hidden = !sees(Sight.Machines);
      leaves.hidden = jump === undefined;
      leaves.textContent = t("Jumps away in {seconds} s", { seconds: Math.ceil(jump ?? 0) });
      for (const d of discs) d.update();
    },
  };
}
