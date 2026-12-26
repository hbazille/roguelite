import { ionSeconds } from "../../../data/combat.json";
import { isBeaten } from "../../../sim/battle";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { aimAt, aimedBy, foeOf, machineOf, sendTo, tilesUnder } from "./flying";

export const attack: Chapter = {
  id: "attack", name: t("Win a battle"), on: "flight", about: ["power_reactor", "weapon_laser", "weapon_ion"],
  goal: t("You win a battle when you destroy the enemy reactor, or when you kill its whole crew. In this chapter, you destroy the reactor."),
  learned: [
    t("You win when the enemy reactor is destroyed, or when its whole crew is dead. You lose in the same way."),
    t("An ion shot turns off 1 level of the shield for {seconds} s. The lasers then do more damage.", { seconds: ionSeconds }),
    t("Without a shield, an ion shot takes 1 level from the machine that it hits."),
    t("The reactor is immune to ions and to hacking."),
    t("When the enemy reactor explodes, there is nothing to take."),
  ],
  steps: (helm) => {
    const foe = foeOf(helm), reactor = machineOf(foe, "power_reactor");
    const laser = machineOf(helm.live, "weapon_laser"), ion = machineOf(helm.live, "weapon_ion");
    return [
      {
        text: t("You win if the enemy reactor is destroyed, or if its whole crew is dead. You lose in the same way."),
        why: t("The two reactors are marked. A reactor cannot be repaired: protect yours."),
        show: () => ({ foe: { tiles: tilesUnder(reactor) }, own: { tiles: tilesUnder(machineOf(helm.live, "power_reactor")) } }),
      },
      {
        text: t("Aim at the enemy reactor: click the red target of the laser, then the reactor."),
        why: t("The laser then shoots by itself each time it is ready. The Auto button turns this on or off."),
        isDone: () => aimedBy(helm, "weapon_laser") === reactor, show: () => aimAt(helm, "weapon_laser", tilesUnder(reactor)),
      },
      {
        text: t("The shield stops your laser: aim the ion cannon at any tile of the enemy."),
        why: t("The shield stops the ion shot too, but its generator is ionized: 1 level less for {seconds} s. Ions do no damage.", { seconds: ionSeconds }),
        isDone: () => helm.battle!.fighters[0].aims.has(ion.index),
        show: () => aimAt(helm, "weapon_ion", [...foe.tiles.values()].map((tile) => tile.position)),
      },
      {
        text: t("The reactor is immune to ions and to hacking: you can aim at it, but nothing happens."),
        why: t("Without a shield, ions take 1 level from any other machine. To destroy a reactor, use lasers or missiles."),
        show: () => ({ foe: { tiles: tilesUnder(reactor) } }),
      },
      {
        text: t("Send someone to work on the laser, then wait until the reactor is destroyed."),
        why: t("With one more level, the laser does 1 more damage. ×2 makes time pass faster."),
        isDone: () => isBeaten(helm.battle!, 1), show: () => laser.state.manned ? {} : sendTo(helm, tilesUnder(laser)),
      },
      {
        // The window of the victory waits for it, then closes the chapter.
        text: t("You have won, but the reactor exploded: there is nothing to take from the enemy ship."),
        why: t("To win a component or scrap, kill the crew instead. This is the next chapter."),
      },
    ];
  },
};
