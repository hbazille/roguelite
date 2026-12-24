import { type Battle, claim, type Spoils } from "../../../sim/battle";
import { el } from "../../../ui";
import { tierBadge } from "../../controls/controls";

/** In the middle of the screen, once the battle is over: the result, then what the winner takes. */
export function ending(battle: Battle, restart: () => void) {
  const title = el("h2"), reason = el("p"), prize = el("div", { className: "prize" });
  const again = el("button", { className: "trial", onclick: restart }, "Fight again");
  const root = el("div", { className: "plate ending", hidden: true }, title, reason, prize, again);
  const { objects } = battle.fighters[0].live;
  root.setAttribute("role", "alert");

  function showPrize(spoils: Spoils) {
    const { taken, components, scrap } = spoils, take = (choice: Parameters<typeof claim>[1]) => {
      claim(battle, choice);
      showPrize(spoils);
    };
    if (taken) {
      const lost = "scrap" in taken && taken.lost ? `, ${taken.lost} lost: the storage is full` : "";
      prize.replaceChildren(el("p", {}, "scrap" in taken ? `${taken.scrap} scrap taken${lost}` : `${objects.get(taken.component)!.name} taken`));
      return;
    }
    const cards = components.map((id) => {
      const { name, tier, geometry } = objects.get(id)!;
      return el("button", { onclick: () => take({ component: id }) }, tierBadge(tier), name, el("small", {}, geometry));
    });
    prize.replaceChildren(el("p", {}, "Take the scrap, or one component"),
      el("button", { className: "scrap", onclick: () => take("scrap") }, `${scrap} scrap`), el("div", { className: "wreck" }, ...cards));
  }

  return {
    root,
    update() {
      if (!battle.end || !root.hidden) return;
      const { winner, reason: why, spoils } = battle.end;
      root.hidden = false;
      title.textContent = winner ? "Defeat" : "Victory";
      reason.textContent = `${winner ? "Your ship" : "The enemy"}: ${why.toLowerCase()}`;
      if (!winner) showPrize(spoils);
    },
  };
}
