import type { Battle } from "../../../sim/battle";
import { el } from "../../../ui";
import type { Helm } from "../helm";

/** In the middle of the screen: the enemy pays for its life, and waits for the answer. */
export function offer(helm: Helm, battle: Battle) {
  const text = el("p"), answer = (accept: boolean) => () => helm.order({ do: "answer", accept });
  const root = el("div", { className: "plate ending", hidden: true }, el("h2", {}, "The enemy gives up"), text,
    el("div", { className: "answers" }, el("button", { className: "trial", onclick: answer(true) }, "Let it go"),
      el("button", { className: "plain", onclick: answer(false) }, "Refuse")),
    el("small", {}, "If you refuse, it tries to jump away with everything."));
  root.setAttribute("role", "alertdialog");
  root.setAttribute("aria-label", "Offer");
  return {
    root,
    update() {
      const now = battle.offer;
      root.hidden = !now;
      if (now) text.textContent = `It offers ${now.ransom.money} money and ${now.ransom.scrap} scrap for its life`;
    },
  };
}
