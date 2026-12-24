import type { Battle } from "../../../sim/battle";
import type { Helm } from "../helm";
import { ending } from "./ending";
import { escape } from "./escape";
import { foePanel } from "./foe";
import { offer } from "./offer";
import "./battle.css";

/** What a battle adds to the screen: the enemy, the way out, what the enemy offers, and the end. `finish`: once the player has read it. */
export function battlePanels(helm: Helm, battle: Battle, finish: () => void) {
  const foe = foePanel(battle), away = escape(helm, battle), deal = offer(helm, battle), end = ending(battle, finish);
  return {
    foe: foe.root, escape: away.root, notices: [deal.root, end.root],
    update() { for (const panel of [foe, away, deal, end]) panel.update(); },
  };
}
