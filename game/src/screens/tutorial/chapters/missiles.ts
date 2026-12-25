import { jumpSeconds } from "../../../data/combat.json";
import { dronesOf, isStanding, jumpIn } from "../../../sim/live";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { aimAt, foeOf, machineOf, tilesUnder } from "./flying";

export const missiles: Chapter = {
  id: "missiles", name: t("Missiles and drones"), on: "flight", about: ["weapon_rocket", "weapon_drone_bay"],
  remember: t("Only missiles destroy the floor, and drones only stop missiles."),
  steps: (helm) => {
    const { live, battle } = helm, foe = foeOf(helm), launcher = machineOf(foe, "weapon_rocket"), own = machineOf(live, "weapon_rocket");
    return [
      {
        text: t("Aim the missile launcher: a tile of the enemy, then the side it comes from."),
        why: t("A missile ignores the shield, and explodes on the first tile on its way."),
        isDone: () => !!battle?.fighters[0].aims.has(own.index),
        show: () => aimAt(helm, "weapon_rocket", tilesUnder(launcher)),
      },
      {
        text: t("The enemy has missiles too: launch a drone."), why: t("It shoots them down, one at a time."),
        isDone: () => dronesOf(live).all > 0, show: () => ({ click: '[data-component="weapon_drone_bay"] .now' }),
      },
      {
        text: t("Wait for your missiles to tear off a tile."), why: t("Each missile, and each drone, takes one slot of your storage."),
        isDone: () => [...foe.tiles.values()].some((tile) => !isStanding(foe, tile.position)),
      },
      {
        text: t("That is enough: click Jump away."), why: t("The engines need {seconds} s, less with someone on the bridge.", { seconds: jumpSeconds }),
        isDone: () => jumpIn(live) !== undefined, show: () => ({ click: ".escape" }),
      },
    ];
  },
};
