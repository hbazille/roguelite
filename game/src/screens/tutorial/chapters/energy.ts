import { driveOf, energyOf } from "../../../sim/live";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { isRunning, machineOf, switchOf } from "./flying";

export const energy: Chapter = {
  id: "energy", name: t("Energy"), on: "flight", about: ["power_reactor", "shield_generator", "thruster_engine"],
  goal: t("The reactor gives energy, and the other machines use it. This chapter shows how to choose which machines run."),
  learned: [
    t("The golden cells at the bottom left are the energy that is still free."),
    t("A click on a machine, at the bottom, switches it on or off."),
    t("When no energy is left, switch a machine off to start another one."),
    t("The ring around a machine shows its structure points: it empties with damage. The small number is its level."),
    t("Engines stronger than the ship needs dodge a part of the missiles."),
  ],
  steps: ({ live }) => {
    const { given } = energyOf(live), left = () => energyOf(live).given - energyOf(live).used;
    const needsOf = (component: string) => machineOf(live, component).spec.needs ?? 0, shield = needsOf("shield_generator");
    return [
      {
        text: t("Your reactor gives {all} points of energy. The bottom left of the screen shows how many are free.", { all: given }),
        why: t("{left}/{all}: each golden cell is a point of energy that no machine uses.", { left: left(), all: given }),
        show: () => ({ look: '.systems .reserve, [data-component="power_reactor"]' }),
      },
      {
        text: t("The cells above a machine are the energy that it needs: golden if it gets it, dark if it does not."),
        why: t("The shield needs {shield} and gets nothing: it is off. The laser needs {laser} and gets it: it runs.", {
          shield, laser: needsOf("weapon_laser"),
        }),
        show: () => ({ look: '[data-component="shield_generator"] .energy, [data-component="weapon_laser"] .energy' }),
      },
      {
        text: t("The ring around a machine shows its structure points: it empties with damage. The small number is its level."),
        why: t("A machine that loses a single point stops until the crew repairs it, except the reactor. Its sign turns red."),
        show: () => ({ look: ".systems .disc" }),
      },
      {
        text: t("Click the shield to switch it on."), why: t("It takes {count} points of energy: fewer golden cells are left.", { count: shield }),
        isDone: () => isRunning(live, "shield_generator"), show: () => switchOf("shield_generator"),
      },
      {
        text: t("This ship has two engines, and only one is on: click the engines to start the second one."),
        why: t("With both, the ship can dodge missiles, but not lasers. Your chance to dodge is shown on the left."),
        isDone: () => driveOf(live).evasion > 0, show: () => ({ ...switchOf("thruster_engine"), look: ".dodge" }),
      },
      {
        text: t("No energy is left for the ion cannon: switch the infirmary off, then switch the ion cannon on."),
        why: t("The infirmary heals the crew. Nobody needs it now: its energy is more useful for a weapon."),
        isDone: () => isRunning(live, "weapon_ion"), show: () => switchOf(left() < needsOf("weapon_ion") ? "life_infirmary" : "weapon_ion"),
      },
    ];
  },
};
