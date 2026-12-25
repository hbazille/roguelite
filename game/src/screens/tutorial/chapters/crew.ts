import { hit, isAlive, type Member } from "../../../sim/live";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { isRunning, machineOf, sendTo, switchOf, tilesUnder } from "./flying";

/** Health that the wounded one loses, then gets back. */
const WOUND = 40, HEALED = 8;

export const crew: Chapter = {
  id: "crew", name: t("Crew"), on: "flight", about: ["life_infirmary"],
  goal: t("Send your crew where it is needed: to work, to repair, to heal."),
  remember: t("Without an order, the crew repairs what is beside them."),
  steps: (helm) => {
    const { live } = helm, laser = machineOf(live, "weapon_laser"), shield = machineOf(live, "shield_generator"), care = machineOf(live, "life_infirmary");
    let wounded: Member | undefined, before = 0;
    return [
      {
        text: t("Choose someone: click them on the ship, or in the list on the left."), why: t("Esc or a right click puts them down."),
        isDone: () => !!helm.member, show: () => ({ click: ".member" }),
      },
      {
        text: t("Send them to the laser: click it."), why: t("With someone at work, a machine wins one level: its number turns green."),
        isDone: () => laser.state.manned, show: () => ({ ...sendTo(helm, tilesUnder(laser)), look: '[data-component="weapon_laser"] .disc' }),
      },
      {
        text: t("The shield is broken: send someone to repair it."), why: t("A broken machine can always be repaired."),
        begin: () => hit(live, { look: "laser", beam: true, damage: shield.spec.structure, ignoresShield: true }, tilesUnder(shield)[0]!),
        isDone: () => isRunning(live, "shield_generator"), show: () => sendTo(helm, tilesUnder(shield)),
      },
      {
        text: t("Someone is hurt: switch the infirmary on, then send them beside it."), why: t("It heals everyone on the tiles around it."),
        begin() {
          wounded = helm.member ?? live.crew.find(isAlive);
          if (!wounded) return;
          const { position, station, seated } = wounded.state, tile = seated && station !== undefined ? tilesUnder(live.machines[station]!).at(-1)! : position;
          hit(live, { look: "laser", beam: true, damage: 1, hurtsCrew: WOUND, ignoresShield: true }, tile);
          before = wounded.state.health;
        },
        isDone: () => !!wounded && wounded.state.health >= before + HEALED,
        show: () => isRunning(live, "life_infirmary") ? sendTo(helm, tilesUnder(care)) : switchOf("life_infirmary"),
      },
    ];
  },
};
