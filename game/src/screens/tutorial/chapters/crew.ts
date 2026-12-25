import { hit, isAlive, type Member } from "../../../sim/live";
import { t } from "../../../text";
import type { Chapter } from "./chapter";
import { isRunning, machineOf, sendTo, switchOf, tilesUnder } from "./flying";

/** Health that the wounded one loses, then gets back. */
const WOUND = 40, HEALED = 8;
/** Structure that the shield loses: far from broken, and yet it stops. */
const DENT = 2;
const SHIELD_SIGN = '[data-component="shield_generator"] .disc';

export const crew: Chapter = {
  id: "crew", name: t("Crew"), on: "flight", about: ["life_infirmary"],
  goal: t("Send your crew where it is needed: to work, to repair, to heal."),
  remember: t("A damaged machine no longer works: send someone to repair it, right away."),
  steps: (helm) => {
    const { live, clock } = helm, laser = machineOf(live, "weapon_laser"), shield = machineOf(live, "shield_generator");
    const care = machineOf(live, "life_infirmary");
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
        text: t("Your shield was hit: damaged, it stops. Its sign turns red."),
        why: t("Even a small hit stops a machine until it is repaired. Only the reactor goes on."),
        // The player has the time to read: nobody repairs it in the meantime.
        begin() {
          hit(live, { look: "laser", beam: true, damage: DENT, ignoresShield: true }, tilesUnder(shield)[0]!);
          clock.speed = 0;
        },
        show: () => ({ own: { tiles: tilesUnder(shield) }, look: SHIELD_SIGN }),
      },
      {
        text: t("Repair it: send someone to the shield. Once whole again, it restarts."),
        why: t("Without an order, the crew also repairs what is beside them."),
        isDone: () => isRunning(live, "shield_generator"), show: () => ({ ...sendTo(helm, tilesUnder(shield)), look: SHIELD_SIGN }),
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
