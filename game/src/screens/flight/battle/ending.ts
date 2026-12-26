import { type Cargo, cargoOf, ITEMS, wreckOf } from "../../../sim/live";
import type { Battle, End, Spoils } from "../../../sim/battle";
import { type GameObject, objectOf } from "../../../sim/objects";
import { isFull, type Reward, slotsOn, stockUp } from "../../../sim/run";
import { t } from "../../../text";
import { el, replace } from "../../../ui";
import { type Link, type Picture, tierBadge } from "../../controls/controls";
import { type Fact, named } from "../../controls/facts";
import { briefOf, inLine, scaleFor } from "../../controls/objectCard";
import { painter } from "../../controls/painter";
import { sign } from "../../controls/signs";

/** A battle to show, and what comes after it. */
export interface Fight {
  battle: Battle;
  /** Once the player has read the end. After a victory, with the reward. */
  finish: (reward?: Reward) => void;
  /** As soon as the battle is over, before the player reads the end. */
  ended?: () => void;
  /** How far the player went, for a defeat. */
  score?: string;
  /** The components that wait beside the ship, once the battle is over. When there is no more room, a reward takes the place of one of them. */
  reserve?: () => Cargo;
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

/** Size of the pictures on the cards of the rewards, compared with those of a large card. */
const SMALL = .8;

/** Over everything, once the battle is over: how it ended, then the reward to choose after a victory, or the way out after a defeat. */
export function ending({ battle, finish, ended, score, reserve = () => ({}), waits = () => false }: Fight, picture: Picture, exit: Link) {
  // It takes the focus: a key pressed for the battle must not choose a reward.
  const title = el("h2", { tabIndex: -1, autofocus: true }), reason = el("p"), ask = el("strong"), choices = el("div", { className: "rewards" });
  const details = el("aside", { className: "brief" });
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

  /** Something to click: a picture and a name. Pointed at, it says the rest in two lines under the others. `label`: what the click does. */
  function card(label: string, shown: HTMLElement[], about: () => HTMLElement[], choose: () => void) {
    // The second click of a double click must not choose in the list that comes next.
    const button = el("button", { onclick: (e) => { if (e.detail < 2) choose(); } }, ...shown);
    button.setAttribute("aria-label", label);
    const point = () => {
      for (const other of choices.querySelectorAll("button")) other.classList.toggle("pointed", other === button);
      replace(details, about());
    };
    button.onpointerenter = button.onfocus = point;
    return { button, point };
  }

  const machineCard = (label: string, object: GameObject, about: () => HTMLElement[], choose: () => void) => card(label,
    [el("div", { className: "shown" }, picture(object, scaleFor([object]) * SMALL)), el("b", {}, object.name), tierBadge(object.tier)], about, choose);

  /** Shows these cards, with what is known of the first one. */
  function deal(question: string, cards: ReturnType<typeof card>[], ...more: HTMLElement[]) {
    ask.textContent = question;
    replace(choices, [el("div", { className: "offers" }, ...cards.map((c) => c.button)), details, ...more]);
    cards[0]!.point();
  }

  function scrapCard({ scrap, ammo }: Spoils) {
    const { live } = battle.fighters[0], hold = cargoOf(live), full = stockUp(hold, ammo, slotsOn(wreckOf(live).ship, live.objects));
    const items = ITEMS.flatMap(({ id, name }): Fact[] => {
      const count = ammo[id] ?? 0, room = (full[id] ?? 0) - (hold[id] ?? 0);
      return count ? [[name, room < count ? t("{count}, room for {room}", { count, room }) : String(count)]] : [];
    });
    const name = t("{count} scrap", { count: scrap }), title = () => el("b", {}, name);
    return card(t("Take {name}", { name }), [el("div", { className: "shown" }, sign("scrap")), title()],
      () => [el("header", {}, title(), el("span", {}, t("To build tiles and a better hull"))), inLine(items)], () => finish("scrap"));
  }

  function showRewards(spoils: Spoils) {
    const { live } = battle.fighters[0], found = spoils.components.map((id) => objectOf(live.objects, id));
    // Two machines of the same kind, tier and shape are worth the same: one card is enough.
    const worth = ({ component, tier, tiles }: GameObject) => JSON.stringify([component, tier, tiles]);
    const rewards = [...new Map(found.map((object) => [worth(object), object])).values()];
    const owned = wreckOf(live).ship.components.map(({ id }) => objectOf(live.objects, id));
    /** The best one of the same kind aboard. */
    const ownOf = ({ component }: GameObject) => owned.filter((own) => own.component === component).sort((a, b) => b.tier! - a.tier!)[0];
    const take = ({ id }: GameObject) => isFull(reserve()) ? showSwap(id, spoils) : finish({ component: id });
    void paint("rewards", rewards, () => deal(t("Choose your reward"), [scrapCard(spoils), ...rewards.map((object) =>
      machineCard(t("Take {name}", { name: named(object) }), object, () => briefOf(object, { own: ownOf(object) }), () => take(object)))]));
    see(false);
    peek.hidden = false;
  }

  /** The reserve is full: which one of its components makes room for the reward. */
  function showSwap(component: string, spoils: Spoils) {
    const { objects } = battle.fighters[0].live, own = Object.entries(reserve()).filter(([, count]) => count > 0).map(([id]) => objectOf(objects, id));
    const back = el("button", { className: "plain", onclick: () => showRewards(spoils) }, `← ${t("Back to the rewards")}`);
    void paint(`instead of ${component}`, own, () => deal(t("The reserve is full. What do you leave behind?"), own.map((object) =>
      machineCard(t("Leave behind {name}", { name: named(object) }), object, () => briefOf(object),
        () => finish({ component, instead: object.id }))), back));
  }

  return {
    root,
    update() {
      const { end } = battle;
      if (!end || root.open || waits()) return;
      ended?.();
      const [name, why, next] = resultOf(end), spoils = "winner" in end && end.winner === 0 && end.spoils, isLost = "winner" in end && end.winner !== 0;
      [title.textContent, reason.textContent] = [name, why];
      root.setAttribute("aria-label", name);
      if (spoils) reason.append(ask);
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
