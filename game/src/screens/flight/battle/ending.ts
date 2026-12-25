import type { Battle, End, Spoils } from "../../../sim/battle";
import { objectOf } from "../../../sim/objects";
import type { Reward } from "../../../sim/run";
import { el, replace } from "../../../ui";
import type { Picture } from "../../controls/controls";
import { named } from "../../controls/facts";
import { aboutObject } from "../../controls/objectCard";
import { painter } from "../../controls/painter";
import { sign } from "../../controls/signs";

/** A battle to show, and what comes after it. */
export interface Fight {
  battle: Battle;
  /** Once the player has read the end. After a victory, with the reward. */
  finish: (reward?: Reward) => void;
  /** How much of the scrap of the enemy has room in the storage. */
  scrapThatFits: () => number;
}

function resultOf(end: End): [title: string, reason: string, next: string] {
  if ("fled" in end) return [end.fled ? "The enemy is gone" : "Escaped", `${end.fled ? "It" : "Your ship"} jumped away: nothing to take`, "Continue"];
  if ("spared" in end) return ["Paid", `The enemy leaves ${end.ransom.money} money and ${end.ransom.scrap} scrap`, "Continue"];
  const why = end.reason.toLowerCase();
  return end.winner ? ["Defeat", `Your ship: ${why}`, "Start again"] : ["Victory", `The enemy: ${why}. ${end.spoils.money} money found`, "Continue"];
}

/** Over everything, once the battle is over: how it ended, then the reward to choose after a victory. */
export function ending({ battle, finish, scrapThatFits }: Fight, picture: Picture) {
  // It takes the focus: a key pressed for the battle must not choose a reward.
  const title = el("h2", { tabIndex: -1, autofocus: true }), reason = el("p"), choices = el("div", { className: "rewards" });
  const root = el("dialog", { className: "plate ending" }, title, reason, choices), paint = painter(root);
  root.setAttribute("role", "alertdialog");
  // Something must be answered: Escape does not close it.
  root.onkeydown = (e) => { if (e.key === "Escape") e.preventDefault(); };
  root.oncancel = (e) => e.preventDefault();

  function scrapCard(scrap: number) {
    const fits = scrapThatFits(), text = fits < scrap ? `The storage only has room for ${fits}` : "To build tiles and a better hull";
    const card = el("button", { className: "about", onclick: () => finish("scrap") },
      el("div", { className: "shown" }, sign("scrap")), el("header", {}, el("b", {}, `${scrap} scrap`)), el("p", {}, text));
    card.setAttribute("aria-label", `Take ${scrap} scrap`);
    return card;
  }

  function showRewards({ components, scrap }: Spoils) {
    const objects = components.map((id) => objectOf(battle.fighters[0].live.objects, id));
    void paint("rewards", objects, () => replace(choices, [scrapCard(scrap), ...objects.map((object) => {
      const card = el("button", { className: "about", onclick: () => finish({ component: object.id }) }, ...aboutObject(object, picture));
      card.setAttribute("aria-label", `Take ${named(object)}`);
      return card;
    })]));
  }

  return {
    root,
    update() {
      const { end } = battle;
      if (!end || root.open) return;
      const [name, why, next] = resultOf(end), isWon = "winner" in end && end.winner === 0;
      [title.textContent, reason.textContent] = [name, why];
      root.setAttribute("aria-label", name);
      if (isWon) reason.append(el("strong", {}, "Choose your reward"));
      else root.append(el("button", { className: "trial", onclick: () => finish() }, next));
      root.showModal();
      if (isWon) showRewards(end.spoils);
    },
  };
}
