import { Sight, sightOf } from "../../../sim/live";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { aimAt, foeOf, isRunning, machineOf, sendTo, switchOf, tilesUnder } from "./flying";

export const spying: Chapter = {
  id: "spying", name: t("See and hack"), on: "flight", about: ["nerve_sensors", "nerve_hacking"],
  goal: t("Learn what the enemy hides, then take control of its machines."),
  remember: t("Each level of sensors shows more: the places, the machines, the walls, then everything."),
  steps: (helm) => {
    const { live } = helm, foe = foeOf(helm), shield = machineOf(foe, "shield_generator"), sensors = machineOf(live, "nerve_sensors");
    return [
      {
        text: t("You only see the hull of the enemy: switch the sensors on."), why: t("They find the places of its machines."),
        isDone: () => sightOf(live) >= Sight.Places, show: () => switchOf("nerve_sensors"),
      },
      {
        text: t("Gray places are not enough: send someone to the sensors to raise their level."),
        why: t("From level 1 to 2, they show which machines these are."),
        isDone: () => sightOf(live) >= Sight.Machines,
        show: () => isRunning(live, "nerve_sensors") ? sendTo(helm, tilesUnder(sensors)) : switchOf("nerve_sensors"),
      },
      {
        text: t("Aim the hacking station at the shield of the enemy, then wait."), why: t("If it is stronger than its defense, the machine loses a level."),
        isDone: () => foe.machines.some((m) => m.state.hacked.length),
        show: () => helm.battle?.fighters[0].aims.size ? {} : aimAt(helm, "nerve_hacking", tilesUnder(shield)),
      },
    ];
  },
};
