import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { aimAt, aimedBy, cardOf, foeOf, machineOf, sendTo, tilesUnder } from "./flying";

export const levels: Chapter = {
  id: "levels", name: t("One more level"), on: "flight", about: ["weapon_laser", "shield_generator"],
  goal: t("Your laser is too weak for this shield. Raise its level with your crew."),
  remember: t("Stopped by a shield? Someone who works on the laser gets it through."),
  steps: (helm) => {
    const foe = foeOf(helm), reactor = machineOf(foe, "power_reactor"), laser = machineOf(helm.live, "weapon_laser");
    let hasShot = false;
    /** Its first shot has arrived. */
    const isSeen = () => {
      const isFlying = helm.battle!.flights.some((f) => f.by === 0), isOver = hasShot && !isFlying;
      hasShot ||= isFlying;
      return isOver;
    };
    return [
      {
        text: t("Click the red target of the laser, then the enemy reactor."), why: t("The laser is of level 1: its shots have a power of 1."),
        isDone: () => aimedBy(helm, "weapon_laser") === reactor, show: () => aimAt(helm, "weapon_laser", tilesUnder(reactor)),
      },
      {
        text: t("Watch the shot: the shield of the enemy stops it."), why: t("Each level takes 1 power: 1 - 1 = 0 damage. The shield stays as it is."),
        isDone: isSeen, show: () => ({ look: `${cardOf("weapon_laser")}, .foe .pips` }),
      },
      {
        text: t("Send someone to work on the laser: it goes up to level 2."), why: t("Someone at work gives one more level. The number turns green."),
        isDone: () => laser.state.manned, show: () => ({ ...sendTo(helm, tilesUnder(laser)), look: '[data-component="weapon_laser"] .disc' }),
      },
      {
        text: t("Watch the next shot: it gets through the shield."),
        why: t("2 - 1 = 1 damage. Someone at work helps any machine but the reactor."),
        isDone: () => foe.machines.some((m) => m.state.structure < m.spec.structure),
        show: () => laser.state.manned ? { look: ".foe .pips" } : sendTo(helm, tilesUnder(laser)),
      },
    ];
  },
};
