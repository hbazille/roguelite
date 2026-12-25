import { landingOf } from "../../../sim/live";
import { t } from "../../../text";
import { el } from "../../../ui";
import type { Aiming } from "./aiming";

/** Over the enemy, while the player chooses a target: what to do now. */
export function aimDock(aiming: Aiming, cancel: () => void) {
  const text = el("span");
  const root = el("div", { className: "aim", hidden: true }, text, el("button", { onclick: cancel }, t("Cancel")));
  root.setAttribute("aria-label", t("Aim"));
  return {
    root,
    update() {
      const { weapon } = aiming;
      root.hidden = !weapon;
      if (weapon) text.textContent = t("{name}: {text}", { name: weapon.object.name, text: nextStep(aiming) });
    },
  };
}

function nextStep({ weapon, tile, toward, foe }: Aiming): string {
  const shot = weapon?.spec.shot;
  if (!shot) return t("choose a door or a machine");
  if (!tile || !foe) return shot.fromEdge ? t("choose a tile (1 of 2)") : t("choose a tile");
  const [first] = toward ? landingOf(foe, shot, tile, toward) : [], isStopped = first && first.join() !== tile.join();
  return isStopped ? t("from there, another tile stops it first") : t("click the side it comes from (2 of 2)");
}
