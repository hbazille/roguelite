import { hackSeconds } from "../../../data/combat.json";
import { Sight, sightOf } from "../../../sim/live";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { aimAt, foeOf, isRunning, machineOf, sendTo, switchOf, tilesUnder } from "./flying";

export const spying: Chapter = {
  id: "spying", name: t("See and hack"), on: "flight", about: ["nerve_sensors", "nerve_hacking"],
  goal: t("Sensors show what is inside the enemy ship. A hacking station takes levels from its machines. This chapter shows how to use both."),
  learned: [
    t("Sensors of level 1 show where the machines are. At level 2, they show each machine and its state."),
    t("At level 3, sensors show the walls and the doors. At level 4, they show everything, even the crew."),
    t("Hacking only works when your station is stronger than the defense of the enemy."),
    t("A hacked machine loses 1 level for {seconds} s. At level 0, it stops.", { seconds: hackSeconds }),
    t("The reactor is immune to ions and to hacking."),
  ],
  steps: (helm) => {
    const { live } = helm, foe = foeOf(helm), shield = machineOf(foe, "shield_generator"), sensors = machineOf(live, "nerve_sensors");
    return [
      {
        text: t("You only see the hull of the enemy: switch your sensors on."), why: t("At level 1, they show where the machines are, in gray."),
        isDone: () => sightOf(live) >= Sight.Places, show: () => switchOf("nerve_sensors"),
      },
      {
        text: t("You cannot tell which machines these are yet: send someone to work on the sensors."),
        why: t("At level 2, they show each machine and its state: damaged, on fire, ionized or hacked."),
        isDone: () => sightOf(live) >= Sight.Machines,
        show: () => isRunning(live, "nerve_sensors") ? sendTo(helm, tilesUnder(sensors)) : switchOf("nerve_sensors"),
      },
      {
        text: t("Aim the hacking station at the shield generator of the enemy, then wait."),
        why: t("Your station is stronger than the defense of the enemy: the shield loses 1 level for {seconds} s.", { seconds: hackSeconds }),
        isDone: () => foe.machines.some((m) => m.state.hacked.length),
        show: () => helm.battle?.fighters[0].aims.size ? {} : aimAt(helm, "nerve_hacking", tilesUnder(shield)),
      },
      {
        text: t("You can hack any machine except the reactor: you can aim at it, but nothing happens."),
        why: t("The reactor is immune to ions too."), show: () => ({ foe: { tiles: tilesUnder(machineOf(foe, "power_reactor")) } }),
      },
    ];
  },
};
