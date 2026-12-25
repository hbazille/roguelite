import { driveOf, energyOf } from "../../../sim/live";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { isRunning, machineOf, switchOf } from "./flying";

export const energy: Chapter = {
  id: "energy", name: t("Energy"), on: "flight", about: ["power_reactor", "shield_generator", "thruster_engine"],
  goal: t("Share the energy of your reactor between your machines."),
  remember: t("You cannot run everything at once: choosing is part of the fight."),
  steps: ({ live }) => {
    const left = () => energyOf(live).given - energyOf(live).used, { needs = 0 } = machineOf(live, "weapon_ion").spec;
    return [
      {
        text: t("Switch the shield on."), why: t("Golden cells are energy. A shield takes a lot of it: 3 for each level."),
        isDone: () => isRunning(live, "shield_generator"), show: () => switchOf("shield_generator"),
      },
      {
        text: t("Click the engines once more: both of them run, and you can dodge."),
        why: t("Strong engines dodge missiles, never lasers. Your chance is on the left: Dodge."),
        isDone: () => driveOf(live).evasion > 0, show: () => ({ ...switchOf("thruster_engine"), look: ".dodge" }),
      },
      {
        text: t("No energy left: stop the infirmary, then start the ion cannon."), why: t("Nobody is aboard to need it."),
        isDone: () => isRunning(live, "weapon_ion"), show: () => switchOf(left() < needs ? "life_infirmary" : "weapon_ion"),
      },
    ];
  },
};
