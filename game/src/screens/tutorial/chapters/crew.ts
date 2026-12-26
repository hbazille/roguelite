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
  goal: t("Your crew makes the machines stronger, and repairs them. This chapter shows how to give orders to the crew, and how to heal someone."),
  learned: [
    t("To move someone, click them, then click where they must go."),
    t("Someone who works on a machine gives it one more level."),
    t("A damaged machine is stopped until someone repairs it. Only the reactor keeps running."),
    t("The infirmary heals those who stand near it, as long as it is on."),
  ],
  steps: (helm) => {
    const { live, clock } = helm, laser = machineOf(live, "weapon_laser"), shield = machineOf(live, "shield_generator");
    const care = machineOf(live, "life_infirmary");
    let wounded: Member | undefined, before = 0;
    return [
      {
        text: t("Select someone from your crew: click them on the ship, or click their name on the left."),
        why: t("Escape or a right click deselects them."),
        isDone: () => !!helm.member, show: () => ({ click: ".member" }),
      },
      {
        text: t("Now click the laser to send this person there."),
        why: t("Someone at work gives a machine one more level: the number of the laser goes from 1 to 2, and turns green."),
        isDone: () => laser.state.manned, show: () => ({ ...sendTo(helm, tilesUnder(laser)), look: '[data-component="weapon_laser"] .disc' }),
      },
      {
        text: t("Your shield generator has been hit. It is damaged, so it stops: its sign is red."),
        why: t("Any damage stops a machine until it is fully repaired. Only the reactor keeps running."),
        // The player has the time to read: nobody repairs it in the meantime.
        begin() {
          hit(live, { look: "laser", beam: true, damage: DENT, ignoresShield: true }, tilesUnder(shield)[0]!);
          clock.speed = 0;
        },
        show: () => ({ own: { tiles: tilesUnder(shield) }, look: SHIELD_SIGN }),
      },
      {
        text: t("Send someone to repair the shield generator. It starts again once it is repaired."),
        why: t("With nothing to do, someone also repairs the machines beside them. At their machine, they stay."),
        isDone: () => isRunning(live, "shield_generator"), show: () => ({ ...sendTo(helm, tilesUnder(shield)), look: SHIELD_SIGN }),
      },
      {
        text: t("Someone is hurt: switch the infirmary on, then send this person beside it."),
        why: t("The infirmary heals everyone within {count} tiles of it.", { count: care.spec.effect!.range }),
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
