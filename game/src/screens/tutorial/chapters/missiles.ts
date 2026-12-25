import { jumpSeconds } from "../../../data/combat.json";
import { driveOf, dronesOf, isStanding, jumpIn, stockOf } from "../../../sim/live";
import { t } from "../../../text";
import { startShooting } from "../plans";
import type { Chapter } from "./chapter";
import { aimAt, foeOf, machineOf, sendTo, switchOf, tilesUnder } from "./flying";

/** The counter of an item, at the top. */
const counterOf = (item: string) => `.hold [data-item="${item}"]`;

export const missiles: Chapter = {
  id: "missiles", name: t("Missiles and drones"), on: "flight", about: ["weapon_rocket", "weapon_drone_bay"],
  goal: t("Missiles and drones are strong, but you only have a few: count them."),
  remember: t("Missiles and drones are used up: buy more in the shop, between two battles."),
  steps: (helm) => {
    const { live, battle } = helm, foe = foeOf(helm), launcher = machineOf(foe, "weapon_rocket"), own = machineOf(live, "weapon_rocket");
    const bay = machineOf(live, "weapon_drone_bay"), isTorn = () => [...foe.tiles.values()].some((tile) => !isStanding(foe, tile.position));
    return [
      {
        text: t("You have one missile left, at the top. Each shot uses one, never more."),
        why: t("They wait in your storage, one per slot. Without any, the launcher is useless."),
        show: () => ({ look: counterOf("rocket") }),
      },
      {
        text: t("A shield never stops a missile: it goes right through it."),
        why: t("Lasers are stopped by a shield. Missiles are dodged, or shot down by drones."), show: () => ({ look: ".foe .pips" }),
      },
      {
        text: t("Aim the missile launcher: a tile of the enemy, then the side it comes from."),
        why: t("It explodes on the first tile on its way."),
        isDone: () => !!battle?.fighters[0].aims.has(own.index),
        show: () => aimAt(helm, "weapon_rocket", tilesUnder(launcher)),
      },
      {
        text: t("Send someone to the launcher: at level {level}, it fires a better missile.", { level: own.object.tier! + 1 }),
        why: t("Same level as the hull: half a tile breaks. One level more: the whole tile."),
        isDone: () => own.state.manned, show: () => ({ ...sendTo(helm, tilesUnder(own)), look: '[data-component="weapon_rocket"] .disc' }),
      },
      {
        text: t("Wait for the shot: a single missile leaves, and tears off a whole tile."),
        why: t("A better launcher fires a stronger missile, but always a single one."),
        // If they all missed, there is nothing more to wait for.
        isDone: () => isTorn() || !stockOf(live, "rocket") && !battle?.flights.length, show: () => ({ look: counterOf("rocket") }),
      },
      {
        text: t("The enemy has missiles too: launch a drone."), why: t("One shot stops a missile of its level. A better missile takes several."),
        begin: () => startShooting(battle!),
        isDone: () => dronesOf(live).all > 0,
        show: () => bay.state.charge < bay.spec.reload! ? { look: counterOf("drone") }
          : { click: '[data-component="weapon_drone_bay"] .now', look: counterOf("drone") },
      },
      {
        text: t("Your engines can dodge what the drones miss: click them until both run."),
        why: t("The more they can carry, the more you dodge: up to 50%. See Dodge, on the left."),
        isDone: () => driveOf(live).evasion > 0, show: () => ({ ...switchOf("thruster_engine"), look: ".dodge" }),
      },
      {
        text: t("That is enough: click Jump away."), why: t("The engines need {seconds} s, less with someone on the bridge.", { seconds: jumpSeconds }),
        isDone: () => jumpIn(live) !== undefined, show: () => ({ click: ".escape" }),
      },
    ];
  },
};
