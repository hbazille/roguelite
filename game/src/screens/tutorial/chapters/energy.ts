import { driveOf, energyOf } from "../../../sim/live";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { isRunning, machineOf, switchOf } from "./flying";

export const energy: Chapter = {
  id: "energy", name: t("Energy"), on: "flight", about: ["power_reactor", "shield_generator", "thruster_engine"],
  goal: t("Share the energy of your reactor between your machines."),
  remember: t("You cannot run everything at once: choosing is part of the fight."),
  steps: ({ live }) => {
    const { given } = energyOf(live), left = () => energyOf(live).given - energyOf(live).used, { needs = 0 } = machineOf(live, "weapon_ion").spec;
    return [
      {
        text: t("Your reactor gives {all} energy. At the bottom left: what is left of it.", { all: given }),
        why: t("{left}/{all}: each golden cell is one energy that no machine uses yet.", { left: left(), all: given }),
        show: () => ({ look: '.systems .reserve, [data-component="power_reactor"]' }),
      },
      {
        text: t("Above each machine, its cells: golden when it gets its energy, dark if not."),
        why: t("The shield needs 3 and has none: it is off. The laser needs 1 and has it."),
        show: () => ({ look: '[data-component="shield_generator"] .energy, [data-component="weapon_laser"] .energy' }),
      },
      {
        text: t("Around a machine, the ring is its structure. The small number is its level."),
        why: t("A damaged machine stops: its sign turns red, until your crew repairs it."),
        show: () => ({ look: ".systems .disc" }),
      },
      {
        text: t("Click the shield to switch it on."), why: t("See the golden cells on the left go down: a shield takes 3 for each level."),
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
