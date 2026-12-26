import { crewFor } from "../sim/live";
import { DIFFICULTIES } from "../sim/run";
import { t, translate } from "../text";
import { el } from "../ui";
import { titleDialog } from "./dialog";
import { backup } from "./run/backup";

/** The modes of the game, over the title, then the difficulties of the arcade mode. A new mode is a line here, and its address in router.ts. */
export function playDialogs() {
  const levels = titleDialog(t("Arcade"), el("nav", {}, ...DIFFICULTIES.map(({ id, name, about, ship, goods }) =>
    el("a", { className: "button", href: `#/arcade/${id}` }, translate(name),
      el("small", {}, translate(about)),
      el("small", {}, t("{tiles} tiles, {crew} people, {money} money, {scrap} scrap", {
        tiles: ship.tiles.length, crew: crewFor(ship).length, money: goods.money ?? 0, scrap: goods.scrap ?? 0,
      }))))), ...(backup() ? [el("p", {}, t("A new game replaces the one in progress."))] : []));
  const choose = () => {
    modes.close();
    levels.showModal();
  };
  const modes = titleDialog(t("Play"), el("nav", {},
    el("button", { className: "button", onclick: choose }, t("Arcade"), el("small", {}, t("Battle after battle, as far as you can"))),
    el("button", { className: "button", disabled: true }, t("Story"), el("small", {}, t("Not ready yet")))));
  return { modes, levels };
}
