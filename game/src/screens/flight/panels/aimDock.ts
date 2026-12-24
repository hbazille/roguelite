import { type Side, SIDES } from "../../../sim/ship";
import { choice, el } from "../../../ui";
import type { Helm } from "../helm";

/** What the arrows mean, for each side the shots fly to. */
const ARROWS: Record<Side, string> = { north: "↑", east: "→", south: "↓", west: "←" };

/** Four arrows to choose the side that shots fly to. */
export function sidePicker(now: () => Side, pick: (side: Side) => void) {
  const root = el("div", { className: "sides", title: "Where the shots fly" });
  const draw = () => root.replaceChildren(choice(SIDES.map((side): [Side, string] => [side, ARROWS[side]]), now(), (side) => { pick(side); draw(); }));
  draw();
  return root;
}

/** Above the bottom of the screen, while the player chooses a target. */
export function aimDock(helm: Helm) {
  const text = el("span"), sides = sidePicker(() => helm.toward, (side) => { helm.toward = side; });
  const root = el("div", { className: "plate extra aim", hidden: true }, text, sides, el("button", { className: "auto", onclick: helm.cancel }, "Cancel"));
  return {
    root,
    update() {
      const { aiming } = helm;
      root.hidden = !aiming;
      if (!aiming) return;
      text.textContent = `${aiming.object.name}: ${aiming.spec.hacks ? "choose a door or a machine" : "choose a tile"} of the enemy`;
      sides.hidden = !aiming.spec.shot;
    },
  };
}
