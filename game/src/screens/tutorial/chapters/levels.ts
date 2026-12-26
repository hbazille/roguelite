import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { aimAt, aimedBy, cardOf, foeOf, machineOf, sendTo, tilesUnder } from "./flying";

export const levels: Chapter = {
  id: "levels", name: t("Get through a shield"), on: "flight", about: ["weapon_laser", "shield_generator"],
  goal: t("The shield of the enemy stops your laser. This chapter shows why, and how your crew makes the laser strong enough."),
  learned: [
    t("To aim, click the red target of a weapon, then a tile of the enemy."),
    t("Each level of a shield takes 1 from the power of a laser. The shield itself does not wear out."),
    t("A laser of level 1 does nothing to a shield of level 1. A laser of level 2 does 1 damage."),
    t("Someone at work gives one more level to any machine, except the reactor."),
  ],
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
        text: t("Aim at the enemy reactor: click the red target of the laser, then the reactor."),
        why: t("Your laser has level 1: its shots have a power of 1."),
        isDone: () => aimedBy(helm, "weapon_laser") === reactor, show: () => aimAt(helm, "weapon_laser", tilesUnder(reactor)),
      },
      {
        text: t("Watch the shot: the shield of the enemy stops it."),
        why: t("The shield has 1 level, which takes 1 from the power of the laser: 1 - 1 = 0 damage."),
        isDone: isSeen, show: () => ({ look: `${cardOf("weapon_laser")}, .foe .pips` }),
      },
      {
        text: t("Send someone to work on the laser: it goes from level 1 to level 2."),
        why: t("The level of a machine is the small number beside it. It is green when someone works there."),
        isDone: () => laser.state.manned, show: () => ({ ...sendTo(helm, tilesUnder(laser)), look: '[data-component="weapon_laser"] .disc' }),
      },
      {
        text: t("Watch the next shot: this time, it goes through the shield."),
        why: t("The laser now has a power of 2: 2 - 1 = 1 damage."),
        isDone: () => foe.machines.some((m) => m.state.structure < m.spec.structure),
        show: () => laser.state.manned ? { look: ".foe .pips" } : sendTo(helm, tilesUnder(laser)),
      },
    ];
  },
};
