import { cargoOf, ITEMS, wreckOf } from "../../../sim/live";
import type { Battle, End, Spoils } from "../../../sim/battle";
import { type GameObject, objectOf } from "../../../sim/objects";
import { type Reward, slotsOn, stockUp } from "../../../sim/run";
import { t } from "../../../text";
import { el, replace } from "../../../ui";
import type { Link, Picture } from "../../controls/controls";
import { type Fact, list, named } from "../../controls/facts";
import { comparedWith } from "../../controls/objectCard";
import { painter } from "../../controls/painter";
import { sign } from "../../controls/signs";

/** A battle to show, and what comes after it. */
export interface Fight {
  battle: Battle;
  /** Once the player has read the end. After a victory, with the reward. */
  finish: (reward?: Reward) => void;
  /** How far the player went, for a defeat. */
  score?: string;
  /** Something must be read before the end shows itself: a lesson. */
  waits?: () => boolean;
}

function resultOf(end: End): [title: string, reason: string, next: string] {
  if ("fled" in end) return end.fled ? [t("The enemy is gone"), t("It jumped away: nothing to take"), t("Continue")]
    : [t("Escaped"), t("Your ship jumped away: nothing to take"), t("Continue")];
  if ("spared" in end) return [t("Paid"), t("The enemy leaves {money} money and {scrap} scrap", end.ransom), t("Continue")];
  const why = end.reason.toLowerCase();
  if (end.winner) return [t("Defeat"), t("Your ship: {why}", { why }), t("Start again")];
  return !end.spoils ? [t("Victory"), t("The enemy reactor exploded: nothing is left to take"), t("Continue")]
    : [t("Victory"), t("The enemy: {why}. {money} money found", { why, money: end.spoils.money }), t("Continue")];
}

/** Size of the pictures of the rewards, compared with those of the shop: they all stand in one row. */
const SMALL = .5;

/** Over everything, once the battle is over: how it ended, then the reward to choose after a victory, or the way out after a defeat. */
export function ending({ battle, finish, score, waits = () => false }: Fight, picture: Picture, exit: Link) {
  // It takes the focus: a key pressed for the battle must not choose a reward.
  const title = el("h2", { tabIndex: -1, autofocus: true }), reason = el("p"), choices = el("div", { className: "rewards" });
  // The window opens over the ship: it makes way for it, and comes back.
  const peek = el("button", { className: "plain peek", hidden: true, onclick: () => see(!root.classList.contains("away")) });
  const root = el("dialog", { className: "plate ending" }, title, reason, peek, choices), paint = painter(root);
  root.setAttribute("role", "alertdialog");
  // Something must be answered: Escape does not close it.
  root.onkeydown = (e) => { if (e.key === "Escape") e.preventDefault(); };
  root.oncancel = (e) => e.preventDefault();

  function see(isShip: boolean) {
    root.classList.toggle("away", isShip);
    peek.textContent = isShip ? t("Back to the rewards") : t("See my ship");
  }

  function scrapCard({ scrap, ammo }: Spoils) {
    const { live } = battle.fighters[0], hold = cargoOf(live), full = stockUp(hold, ammo, slotsOn(wreckOf(live).ship, live.objects));
    const items = ITEMS.flatMap(({ id, name }): Fact[] => {
      const count = ammo[id] ?? 0, room = (full[id] ?? 0) - (hold[id] ?? 0);
      return count ? [[name, room < count ? t("{count}, room for {room}", { count, room }) : String(count)]] : [];
    });
    const card = el("button", { className: "about", onclick: () => finish("scrap") },
      el("div", { className: "shown" }, sign("scrap")), el("header", {}, el("b", {}, t("{count} scrap", { count: scrap }))),
      el("p", {}, t("To build tiles and a better hull")), ...(items.length ? [list(items)] : []));
    card.setAttribute("aria-label", t("Take {name}", { name: t("{count} scrap", { count: scrap }) }));
    return card;
  }

  function showRewards(spoils: Spoils) {
    const { live } = battle.fighters[0], rewards = spoils.components.map((id) => objectOf(live.objects, id));
    const owned = wreckOf(live).ship.components.map(({ id }) => objectOf(live.objects, id));
    /** The best one of the same kind aboard. */
    const ownOf = ({ component }: GameObject) => owned.filter((own) => own.component === component).sort((a, b) => b.tier! - a.tier!)[0];
    const small: Picture = (object, scale) => picture(object, scale * SMALL);
    const cardOf = (object: GameObject) => {
      const card = el("button", { className: "about", onclick: () => finish({ component: object.id }) }, ...comparedWith(ownOf(object), object, small));
      card.setAttribute("aria-label", t("Take {name}", { name: named(object) }));
      return card;
    };
    void paint("rewards", rewards, () => replace(choices, [scrapCard(spoils), ...rewards.map(cardOf)]));
    see(false);
    peek.hidden = false;
  }

  return {
    root,
    update() {
      const { end } = battle;
      if (!end || root.open || waits()) return;
      const [name, why, next] = resultOf(end), spoils = "winner" in end && end.winner === 0 && end.spoils, isLost = "winner" in end && end.winner !== 0;
      [title.textContent, reason.textContent] = [name, why];
      root.setAttribute("aria-label", name);
      if (spoils) reason.append(el("strong", {}, t("Choose your reward")));
      else root.append(el("button", { className: "trial", onclick: () => finish() }, next));
      if (isLost) {
        if (score) reason.append(el("strong", {}, score));
        root.append(el("a", { className: "plain", href: exit.href }, `← ${exit.label}`));
      }
      root.showModal();
      if (spoils) showRewards(spoils);
    },
  };
}
