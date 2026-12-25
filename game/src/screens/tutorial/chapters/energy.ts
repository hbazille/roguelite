import { driveOf, energyOf } from "../../../sim/live";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { isRunning, machineOf, switchOf } from "./flying";

export const energy: Chapter = {
  id: "energy", name: t("Energy"), on: "flight", about: ["power_reactor", "shield_generator", "thruster_engine"],
  remember: t("You cannot run everything at once: choosing is part of the fight."),
  steps: ({ live }) => {
    const left = () => energyOf(live).given - energyOf(live).used, { needs = 0 } = machineOf(live, "weapon_ion").spec;
    return [
      {
        text: t("Switch the shield on."), why: t("The reactor fills the golden cells, and each machine takes some."),
        isDone: () => isRunning(live, "shield_generator"), show: () => switchOf("shield_generator"),
      },
      {
        text: t("Click the engines once more: both of them will run."), why: t("What they carry on top of the ship helps to dodge missiles."),
        isDone: () => driveOf(live).evasion > 0, show: () => switchOf("thruster_engine"),
      },
      {
        text: t("No energy left: stop the infirmary, then start the ion cannon."), why: t("Nobody is aboard to need it."),
        isDone: () => isRunning(live, "weapon_ion"), show: () => switchOf(left() < needs ? "life_infirmary" : "weapon_ion"),
      },
    ];
  },
};
