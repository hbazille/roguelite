import { isBeaten } from "../../../sim/battle";
import { isAlive } from "../../../sim/live";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { aimAt, foeOf } from "./flying";

export const spoils: Chapter = {
  id: "spoils", name: t("Win its components"), on: "flight", about: ["weapon_laser", "nerve_sensors", "scrap"],
  goal: t("Take a whole component from the enemy: kill its crew, and spare its ship."),
  remember: t("Kill the crew to take something. Destroy the reactor when you are in danger."),
  steps: (helm) => {
    const { battle } = helm, foe = foeOf(helm), last = foe.crew.find(isAlive)!, { position } = last.state;
    const isAimed = () => [...battle!.fighters[0].aims.values()].some((at) => "position" in at && at.position.join() === position.join());
    return [
      {
        text: t("One person is left on this enemy. Without a crew, its ship is yours."),
        why: t("If its reactor explodes, everything is lost: no component, no scrap, no money."),
        show: () => ({ foe: { tiles: [position] } }),
      },
      {
        text: t("Click the red target of the laser, then this person."),
        why: t("A laser hurts whoever stands there. Your sensors show them, from level 4."),
        isDone: isAimed, show: () => aimAt(helm, "weapon_laser", [position]),
      },
      {
        text: t("Two shots are enough. Start time, and wait."), why: t("What you break cannot be taken: do not shoot everywhere."),
        isDone: () => isBeaten(battle!, 1), show: () => ({ look: '[data-component="weapon_laser"] .gun' }),
      },
      {
        text: t("Its crew is dead, and its ship is whole: choose your reward."),
        why: t("Scrap to build, or one component. Those of a better tier are worth the effort."),
      },
    ];
  },
};
