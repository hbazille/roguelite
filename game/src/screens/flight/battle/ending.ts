import type { Battle, End, Spoils } from "../../../sim/battle";
import { objectOf } from "../../../sim/objects";
import type { Reward } from "../../../sim/run";
import { t } from "../../../text";
import { el, replace } from "../../../ui";
import type { Link, Picture } from "../../controls/controls";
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
  /** How far the player went, for a defeat. */
  score?: string;
}

function resultOf(end: End): [title: string, reason: string, next: string] {
  if ("fled" in end) return end.fled ? [t("The enemy is gone"), t("It jumped away: nothing to take"), t("Continue")]
    : [t("Escaped"), t("Your ship jumped away: nothing to take"), t("Continue")];
  if ("spared" in end) return [t("Paid"), t("The enemy leaves {money} money and {scrap} scrap", end.ransom), t("Continue")];
  const why = end.reason.toLowerCase();
  return end.winner ? [t("Defeat"), t("Your ship: {why}", { why }), t("Start again")]
    : [t("Victory"), t("The enemy: {why}. {money} money found", { why, money: end.spoils.money }), t("Continue")];
}

/** Over everything, once the battle is over: how it ended, then the reward to choose after a victory, or the way out after a defeat. */
export function ending({ battle, finish, scrapThatFits, score }: Fight, picture: Picture, exit: Link) {
  // It takes the focus: a key pressed for the battle must not choose a reward.
  const title = el("h2", { tabIndex: -1, autofocus: true }), reason = el("p"), choices = el("div", { className: "rewards" });
  const root = el("dialog", { className: "plate ending" }, title, reason, choices), paint = painter(root);
  root.setAttribute("role", "alertdialog");
  // Something must be answered: Escape does not close it.
  root.onkeydown = (e) => { if (e.key === "Escape") e.preventDefault(); };
  root.oncancel = (e) => e.preventDefault();

  function scrapCard(scrap: number) {
    const fits = scrapThatFits(), text = fits < scrap ? t("The storage only has room for {count}", { count: fits }) : t("To build tiles and a better hull");
    const card = el("button", { className: "about", onclick: () => finish("scrap") },
      el("div", { className: "shown" }, sign("scrap")), el("header", {}, el("b", {}, t("{count} scrap", { count: scrap }))), el("p", {}, text));
    card.setAttribute("aria-label", t("Take {name}", { name: t("{count} scrap", { count: scrap }) }));
    return card;
  }

  function showRewards({ components, scrap }: Spoils) {
    const objects = components.map((id) => objectOf(battle.fighters[0].live.objects, id));
    void paint("rewards", objects, () => replace(choices, [scrapCard(scrap), ...objects.map((object) => {
      const card = el("button", { className: "about", onclick: () => finish({ component: object.id }) }, ...aboutObject(object, picture));
      card.setAttribute("aria-label", t("Take {name}", { name: named(object) }));
      return card;
    })]));
  }

  return {
    root,
    update() {
      const { end } = battle;
      if (!end || root.open) return;
      const [name, why, next] = resultOf(end), isWon = "winner" in end && end.winner === 0, isLost = "winner" in end && !isWon;
      [title.textContent, reason.textContent] = [name, why];
      root.setAttribute("aria-label", name);
      if (isWon) reason.append(el("strong", {}, t("Choose your reward")));
      else root.append(el("button", { className: "trial", onclick: () => finish() }, next));
      if (isLost) {
        if (score) reason.append(el("strong", {}, score));
        root.append(el("a", { className: "plain", href: exit.href }, `← ${exit.label}`));
      }
      root.showModal();
      if (isWon) showRewards(end.spoils);
    },
  };
}
