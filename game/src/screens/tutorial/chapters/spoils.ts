import { isBeaten } from "../../../sim/battle";
import { isAlive } from "../../../sim/live";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { aimAt, foeOf } from "./flying";

export const spoils: Chapter = {
  id: "spoils", name: t("Win its components"), on: "flight", about: ["weapon_laser", "nerve_sensors", "scrap"],
  goal: t("If you kill the enemy crew without destroying the reactor, you can take a component or scrap. This chapter shows how."),
  learned: [
    t("Kill the whole crew of the enemy to win a reward: a component, or scrap."),
    t("A laser hurts whoever stands on the tile that it hits."),
    t("Sensors of level 4 show the crew of the enemy."),
    t("A broken machine cannot be taken. If the reactor explodes, nothing can be taken."),
  ],
  steps: (helm) => {
    const { battle } = helm, foe = foeOf(helm), last = foe.crew.find(isAlive)!, { position } = last.state;
    const isAimed = () => [...battle!.fighters[0].aims.values()].some((at) => "position" in at && at.position.join() === position.join());
    return [
      {
        text: t("Only one person is left aboard the enemy ship. If this person dies, you win."),
        why: t("You can then take something from the ship. If its reactor explodes instead, you get nothing."),
        show: () => ({ foe: { tiles: [position] } }),
      },
      {
        text: t("Aim at this person: click the red target of the laser, then the marked tile."),
        why: t("A laser hurts whoever stands on the tile that it hits. Your sensors of level 4 show you the enemy crew."),
        isDone: isAimed, show: () => aimAt(helm, "weapon_laser", [position]),
      },
      {
        text: t("Start time, then wait: two shots are enough."),
        why: t("Do not shoot at the machines that you want: a broken machine cannot be taken."),
        isDone: () => isBeaten(battle!, 1), show: () => ({ look: '[data-component="weapon_laser"] .gun' }),
      },
      {
        text: t("The enemy crew is dead and its reactor is whole: you can now choose a reward."),
        why: t("You take either one component, or scrap with a part of its missiles and drones."),
      },
    ];
  },
};
