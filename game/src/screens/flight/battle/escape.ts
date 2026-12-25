import type { Battle } from "../../../sim/battle";
import { driveOf, jumpIn } from "../../../sim/live";
import { t } from "../../../text";
import { el, press } from "../../../ui";
import type { Helm } from "../helm";

/** At the top during a battle: to jump away, without taking anything. */
export function escape(helm: Helm, battle: Battle) {
  const { live } = helm, root = el("button", { className: "escape", onclick: () => helm.order({ do: "jump", on: jumpIn(live) === undefined }) });
  return {
    root,
    update() {
      const left = jumpIn(live), { grounded } = driveOf(live);
      root.textContent = left === undefined ? t("Jump away") : t("Jump in {seconds} s", { seconds: Math.ceil(left) });
      root.disabled = !!grounded || !!battle.end;
      root.title = grounded ?? (left === undefined ? t("Ends the battle, with nothing to take") : t("Click to stay"));
      press(root, left !== undefined);
    },
  };
}
