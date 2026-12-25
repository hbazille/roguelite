import { airOf, driveOf, dronesOf, isAlive, shieldOf } from "../../../sim/live";
import { t } from "../../../text";
import { el, press } from "../../../ui";
import { percent } from "../../controls/facts";
import { chip, pips } from "../../controls/meters";
import type { Helm } from "../helm";

/** Left side: what protects the ship. */
function defenses({ live }: Helm) {
  const dodge = chip("dodge", t("Dodge"), t("Chance to dodge a rocket: strong engines, light ship"));
  const shield = pips(t("Shield")), air = chip("life_oxygen", t("Oxygen"));
  const drones = chip("drone", t("Drones"), t("Ready, and all those that guard the ship")), jump = chip("thruster_engine", t("Jump"));
  dodge.root.classList.add("dodge");
  return {
    root: el("section", { className: "defenses" }, shield.root, dodge.root, air.root, drones.root, jump.root),
    update() {
      const { level, full } = shieldOf(live), { evasion, grounded, carried, tiles } = driveOf(live), { ready, all } = dronesOf(live);
      shield.set(level, full);
      dodge.set(percent(evasion));
      air.set(percent(airOf(live)), airOf(live) < .5);
      drones.root.hidden = !all;
      drones.set(`${ready}/${all}`);
      jump.root.title = t("The engines carry {carried} tiles, the ship has {tiles}", { carried, tiles });
      jump.set(grounded ?? t("ready"), !!grounded);
    },
  };
}

/** Left side: the crew. A click chooses someone, then a click on the ship sends them there. One more click on their name puts them down. */
function people(helm: Helm) {
  const rows = helm.live.crew.map((member) => {
    const bar = el("i"), task = el("small");
    const root = el("button", { className: "member", onclick: () => helm.toggle(member) }, el("b", {}, member.name), task, el("u", {}, bar));
    return { member, bar, task, root };
  });
  return {
    root: el("section", { className: "crew" }, ...rows.map((r) => r.root)),
    update() {
      for (const { member, bar, task, root } of rows) {
        const { health, task: now } = member.state;
        bar.style.width = `${health}%`;
        bar.className = health < 35 ? "low" : "";
        task.textContent = t(now);
        // The dead leave the list.
        root.hidden = !isAlive(member);
        press(root, helm.member === member);
      }
    },
  };
}

/** Left side: the shield and the crew, over the view. */
export function crewPanel(helm: Helm) {
  const parts = [defenses(helm), people(helm)];
  return { root: el("aside", { className: "side" }, ...parts.map((p) => p.root)), update: () => parts.forEach((p) => p.update()) };
}
