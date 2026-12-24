import type { Battle } from "../../../sim/battle";
import { driveOf, jumpIn } from "../../../sim/live";
import { el, press } from "../../../ui";
import type { Helm } from "../helm";

/** At the top during a battle: to jump away, without taking anything. */
export function escape(helm: Helm, battle: Battle) {
  const { live } = helm, root = el("button", { className: "escape", onclick: () => helm.order({ do: "jump", on: jumpIn(live) === undefined }) });
  return {
    root,
    update() {
      const left = jumpIn(live), { grounded } = driveOf(live);
      root.textContent = left === undefined ? "Jump away" : `Jump in ${Math.ceil(left)} s`;
      root.disabled = !!grounded || !!battle.end;
      root.title = grounded ?? (left === undefined ? "Ends the battle, with nothing to take" : "Click to stay");
      press(root, left !== undefined);
    },
  };
}
