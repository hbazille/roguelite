import { landingOf } from "../../../sim/live";
import { el } from "../../../ui";
import type { Aiming } from "./aiming";

/** Above the bottom of the screen, while the player chooses a target: what to do now. */
export function aimDock(aiming: Aiming, cancel: () => void) {
  const text = el("span");
  const root = el("div", { className: "plate extra aim", hidden: true }, text, el("button", { className: "plain", onclick: cancel }, "Cancel"));
  root.setAttribute("aria-label", "Aim");
  return {
    root,
    update() {
      const { weapon } = aiming;
      root.hidden = !weapon;
      if (weapon) text.textContent = `${weapon.object.name}: ${nextStep(aiming)}`;
    },
  };
}

function nextStep({ weapon, tile, toward, foe }: Aiming): string {
  const shot = weapon?.spec.shot;
  if (!shot) return "choose a door or a machine";
  if (!tile || !foe) return "choose a tile";
  if (!shot.fromEdge) return "point at the side where it goes, then click";
  const [first] = landingOf(foe, shot, tile, toward), isStopped = first && first.join() !== tile.join();
  return `point at the side it comes from, then click${isStopped ? ". Another tile stops it first" : ""}`;
}
