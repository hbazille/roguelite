import type { Battle } from "../../../sim/battle";
import { driveOf, jumpIn } from "../../../sim/live";
import { el, press } from "../../../ui";
import type { Helm } from "../helm";

/** Bottom of the screen during a battle: to jump away, without taking anything. */
export function escape(helm: Helm, battle: Battle) {
  const { live } = helm, text = el("small");
  const jump = el("button", { className: "plain", onclick: () => helm.order({ do: "jump", on: jumpIn(live) === undefined }) });
  return {
    root: el("div", { className: "plate extra escape" }, jump, text),
    update() {
      const left = jumpIn(live), { grounded } = driveOf(live);
      jump.textContent = left === undefined ? "Jump away" : "Stay";
      jump.disabled = !!grounded || !!battle.end;
      press(jump, left !== undefined);
      text.textContent = grounded ?? (left === undefined ? "Ends the battle" : `Jump in ${Math.ceil(left)} s`);
    },
  };
}
