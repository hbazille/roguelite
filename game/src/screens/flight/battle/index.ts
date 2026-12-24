import type { Battle } from "../../../sim/battle";
import type { Helm } from "../helm";
import { ending } from "./ending";
import { escape } from "./escape";
import { foePanel } from "./foe";
import { offer } from "./offer";
import "./battle.css";

/**
 * What a battle adds to the screen: the frame of the enemy, whose ship is drawn in `scope`, the way out, what the enemy offers, and the end.
 * `aim`: what is written over the enemy while a target is chosen. `finish`: once the player has read the end.
 */
export function battlePanels(helm: Helm, battle: Battle, aim: HTMLElement, finish: () => void) {
  const foe = foePanel(battle, helm.aiming, aim), away = escape(helm, battle), deal = offer(helm, battle), end = ending(battle, finish);
  return {
    foe: foe.root, scope: foe.scope, escape: away.root, notices: [deal.root, end.root],
    update() { for (const panel of [foe, away, deal, end]) panel.update(); },
  };
}
