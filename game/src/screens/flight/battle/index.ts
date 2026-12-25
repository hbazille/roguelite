import type { Link, Picture } from "../../controls/controls";
import type { Helm } from "../helm";
import { ending, type Fight } from "./ending";
import { escape } from "./escape";
import { foePanel } from "./foe";
import { offer } from "./offer";
import "./battle.css";

export type { Fight } from "./ending";

/**
 * What a battle adds to the screen: the frame of the enemy, whose ship is drawn in `scope`, the way out, what the enemy offers, and the end.
 * `aim`: what is written over the enemy while a target is chosen. `exit`: where to go once the ship is lost.
 */
export function battlePanels(helm: Helm, fight: Fight, { aim, picture, exit }: { aim: HTMLElement; picture: Picture; exit: Link }) {
  const { battle } = fight, foe = foePanel(battle, helm.aiming, aim), away = escape(helm, battle), deal = offer(helm, battle);
  const end = ending(fight, picture, exit);
  return {
    foe: foe.root, scope: foe.scope, escape: away.root, notices: [deal.root, end.root],
    update() { for (const panel of [foe, away, deal, end]) panel.update(); },
  };
}
