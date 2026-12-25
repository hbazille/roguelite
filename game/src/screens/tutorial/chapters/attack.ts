import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { aimAt, aimedBy, foeOf, machineOf, sendTo, tilesUnder } from "./flying";

export const attack: Chapter = {
  id: "attack", name: t("Attack"), on: "flight", about: ["weapon_laser", "weapon_ion"],
  remember: t("A ship is lost without its reactor, or without its crew."),
  steps: (helm) => {
    const reactor = machineOf(foeOf(helm), "power_reactor"), laser = machineOf(helm.live, "weapon_laser");
    const aiming = (component: string) => ({
      isDone: () => aimedBy(helm, component) === reactor, show: () => aimAt(helm, component, tilesUnder(reactor)),
    });
    return [
      {
        text: t("Click the red target of the laser, then the enemy reactor."), why: t("It then shoots by itself, as soon as it is ready."),
        ...aiming("weapon_laser"),
      },
      {
        text: t("Its shield stops the laser: aim the ion cannon at the reactor too."), why: t("Ions turn the shield off for a moment."),
        ...aiming("weapon_ion"),
      },
      {
        text: t("Send someone to the laser, then destroy the reactor."), why: t("One more level is one more damage. ×2 makes time faster."),
        // The end of the battle closes the chapter, once the reward is chosen.
        isDone: () => false, show: () => laser.state.manned ? {} : sendTo(helm, tilesUnder(laser)),
      },
    ];
  },
};
