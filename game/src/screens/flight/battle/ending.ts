import type { Battle, End } from "../../../sim/battle";
import { el } from "../../../ui";

function resultOf(end: End): [title: string, reason: string, next: string] {
  if ("fled" in end) return [end.fled ? "The enemy is gone" : "Escaped", `${end.fled ? "It" : "Your ship"} jumped away: nothing to take`, "Continue"];
  if ("spared" in end) return ["Paid", `The enemy leaves ${end.ransom.money} money and ${end.ransom.scrap} scrap`, "Continue"];
  const why = end.reason.toLowerCase();
  return end.winner ? ["Defeat", `Your ship: ${why}`, "Start again"] : ["Victory", `The enemy: ${why}. ${end.spoils.money} money found`, "See what is left"];
}

/** In the middle of the screen, once the battle is over. */
export function ending(battle: Battle, finish: () => void) {
  const title = el("h2"), reason = el("p"), next = el("button", { className: "trial", onclick: finish });
  const root = el("div", { className: "plate ending", hidden: true }, title, reason, next);
  root.setAttribute("role", "alert");
  return {
    root,
    update() {
      if (!battle.end || !root.hidden) return;
      root.hidden = false;
      [title.textContent, reason.textContent, next.textContent] = resultOf(battle.end);
    },
  };
}
