import { isBeaten } from "../../../sim/battle";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { aimAt, aimedBy, foeOf, machineOf, sendTo, tilesUnder } from "./flying";

export const attack: Chapter = {
  id: "attack", name: t("Win a battle"), on: "flight", about: ["power_reactor", "weapon_laser", "weapon_ion"],
  goal: t("To win: destroy the enemy reactor, or kill its whole crew."),
  remember: t("Aim at the reactor or at the crew, and protect yours: this decides every battle."),
  steps: (helm) => {
    const foe = foeOf(helm), reactor = machineOf(foe, "power_reactor");
    const laser = machineOf(helm.live, "weapon_laser"), ion = machineOf(helm.live, "weapon_ion");
    return [
      {
        text: t("You win if its reactor is destroyed, or if its whole crew is dead."),
        why: t("You lose in the same way: these are the two reactors. The rest can be repaired."),
        show: () => ({ foe: { tiles: tilesUnder(reactor) }, own: { tiles: tilesUnder(machineOf(helm.live, "power_reactor")) } }),
      },
      {
        text: t("Aim at the reactor: click the red target of the laser, then the reactor."),
        why: t("It then shoots by itself, as soon as it is ready."),
        isDone: () => aimedBy(helm, "weapon_laser") === reactor, show: () => aimAt(helm, "weapon_laser", tilesUnder(reactor)),
      },
      {
        text: t("Its shield stops the laser: aim the ion cannon at any tile of the enemy."),
        why: t("Wherever they land, ions first turn the shield off, for a moment."),
        isDone: () => helm.battle!.fighters[0].aims.has(ion.index),
        show: () => aimAt(helm, "weapon_ion", [...foe.tiles.values()].map((tile) => tile.position)),
      },
      {
        text: t("Send someone to the laser, then destroy the reactor: victory!"), why: t("One more level is one more damage. ×2 makes time faster."),
        isDone: () => isBeaten(helm.battle!, 1), show: () => laser.state.manned ? {} : sendTo(helm, tilesUnder(laser)),
      },
      {
        // The window of the victory waits for it, then closes the chapter.
        text: t("You win! But the reactor exploded: nothing is left to take on the wreck."),
        why: t("To win a component or scrap, kill its crew instead: see the next chapter."),
      },
    ];
  },
};
