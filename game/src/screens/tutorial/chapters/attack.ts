import { isBeaten } from "../../../sim/battle";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { aimAt, aimedBy, foeOf, machineOf, sendTo, tilesUnder } from "./flying";

export const attack: Chapter = {
  id: "attack", name: t("Win a battle"), on: "flight", about: ["power_reactor", "weapon_laser", "weapon_ion"],
  goal: t("To win: destroy the enemy reactor, or kill its whole crew."),
  remember: t("Aim at the reactor or at the crew, and protect yours: this decides every battle."),
  steps: (helm) => {
    const reactor = machineOf(foeOf(helm), "power_reactor"), laser = machineOf(helm.live, "weapon_laser");
    const aiming = (component: string) => ({
      isDone: () => aimedBy(helm, component) === reactor, show: () => aimAt(helm, component, tilesUnder(reactor)),
    });
    return [
      {
        text: t("You win if its reactor is destroyed, or if its whole crew is dead."),
        why: t("You lose in the same way: these are the two reactors. The rest can be repaired."),
        show: () => ({ foe: { tiles: tilesUnder(reactor) }, own: { tiles: tilesUnder(machineOf(helm.live, "power_reactor")) } }),
      },
      {
        text: t("Aim at the reactor: click the red target of the laser, then the reactor."), why: t("It then shoots by itself, as soon as it is ready."),
        ...aiming("weapon_laser"),
      },
      {
        text: t("Its shield stops the laser: aim the ion cannon at the reactor too."), why: t("Ions turn the shield off for a moment."),
        ...aiming("weapon_ion"),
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
