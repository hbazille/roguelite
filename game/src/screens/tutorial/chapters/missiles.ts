import { evasion, jumpSeconds } from "../../../data/combat.json";
import { driveOf, dronesOf, isStanding, isWorking, jumpIn, stockOf } from "../../../sim/live";
import { t } from "../../../text";
import { percent } from "../../controls/facts";
import { startShooting } from "../plans";
import type { Chapter } from "./chapter";
import { aimAt, aimedBy, foeOf, machineOf, sendTo, switchOf, tilesUnder } from "./flying";

/** The counter of an item, at the top. */
const counterOf = (item: string) => `.hold [data-item="${item}"]`;

export const missiles: Chapter = {
  id: "missiles", name: t("Missiles and drones"), on: "flight", about: ["weapon_rocket", "weapon_drone_bay"],
  goal: t("Missiles go through shields and break the hull. This chapter shows how to use them, and how to stop them with drones and engines."),
  learned: [
    t("Missiles go through shields. They are the only weapon that breaks the hull: the floor tiles of a ship."),
    t("A missile of the same level as the hull breaks half a tile. One level above, it destroys the whole tile."),
    t("Drones shoot down the missiles that come to your ship. Engines dodge some of them."),
    t("Each shot uses a missile, and each launch uses a drone. The shop sells more of them."),
    t("Jump away ends a battle, but you win nothing."),
  ],
  steps: (helm) => {
    const { live, battle, clock } = helm, foe = foeOf(helm), shield = machineOf(foe, "shield_generator"), launcher = machineOf(foe, "weapon_rocket");
    const own = machineOf(live, "weapon_rocket"), bay = machineOf(live, "weapon_drone_bay"), { hull } = foe.ship;
    const torn = () => [...foe.tiles.values()].map((tile) => tile.position).filter((tile) => !isStanding(foe, tile));
    const canLaunch = () => bay.state.charge >= bay.spec.reload!;
    let isGuarded = false;
    /** A missile of the enemy was close, the drones shot at it, and nothing is left of it. */
    const isShotDown = () => {
      const close = battle!.flights.some((f) => f.by === 1 && f.answer);
      isGuarded ||= close && dronesOf(live).all > 0;
      return isGuarded && !close;
    };
    return [
      {
        text: t("You have one missile: the counter is at the top of the screen. Each shot uses one."),
        why: t("Missiles are kept in your storage. Without any missile, the launcher cannot shoot."),
        show: () => ({ look: counterOf("rocket") }),
      },
      {
        text: t("The shield of the enemy does not stop missiles: they go through it."),
        why: t("There are only two ways to avoid a missile: dodge it with the engines, or shoot it down with drones."),
        show: () => ({ look: ".foe .pips" }),
      },
      {
        text: t("Missiles are the only weapon that breaks the hull, which means the floor tiles of the ship."),
        why: t("Lasers and fire only damage the machines, never the tiles under them."),
        show: () => ({ foe: { tiles: tilesUnder(shield) } }),
      },
      {
        text: t("Aim the missile launcher at the shield generator of the enemy, then click the marked arrow."),
        why: t("The arrow is the side the missile comes from. It flies in a straight line, and explodes on the first tile that it meets."),
        // From the right, nothing stands in front.
        isDone: () => aimedBy(helm, "weapon_rocket") === shield, show: () => aimAt(helm, "weapon_rocket", tilesUnder(shield), "west"),
      },
      {
        text: t("Send someone to work on the launcher: it goes from level {from} to level {to}, and so does its missile.", {
          from: own.object.tier!, to: own.object.tier! + 1,
        }),
        why: t("The enemy hull has level {hull}. A missile of level {hull} breaks half a tile, a missile of level {above} breaks a whole tile.", {
          hull, above: hull + 1,
        }),
        isDone: () => own.state.manned, show: () => ({ ...sendTo(helm, tilesUnder(own)), look: '[data-component="weapon_rocket"] .disc' }),
      },
      {
        text: t("Wait for the shot, and watch the missile hit the enemy ship."),
        why: t("A launcher always shoots one missile at a time. At a higher level, the missile is stronger."),
        // If it missed, there is nothing more to wait for.
        isDone: () => torn().length > 0 || !stockOf(live, "rocket") && !battle!.flights.length, show: () => ({ look: counterOf("rocket") }),
      },
      {
        text: t("The hull is broken at the marked place: the tile is gone, and the machine that stood on it has stopped."),
        why: t("The air escapes through the hole. A second missile shot at the same place would go through it, and hit the next tile."),
        show: () => ({ foe: { tiles: torn() } }),
      },
      {
        text: t("The enemy is about to shoot missiles at you: click Launch to send out a drone."),
        why: t("A drone flies around your ship and shoots at the missiles that come. Your storage has {count} drones.", { count: stockOf(live, "drone") }),
        isDone: () => dronesOf(live).all > 0,
        show: () => canLaunch() ? { click: '[data-component="weapon_drone_bay"] .now', look: counterOf("drone") } : { look: counterOf("drone") },
      },
      {
        text: t("The enemy shoots a missile. Watch your drone: it destroys the missile before it reaches your ship."),
        why: t("A drone destroys a missile of its own level with one shot. It is ready again after {seconds} s.", { seconds: bay.spec.guard!.seconds }),
        begin() {
          startShooting(battle!);
          // It lasts half a second: not in fast forward.
          clock.speed = Math.min(1, clock.speed);
        },
        // A launcher that was broken on the way never shoots.
        isDone: () => isShotDown() || !isWorking(foe, launcher), show: () => ({}),
      },
      {
        text: t("Engines can also dodge missiles: click the engines until both of them are on."),
        why: t("The more tiles they can carry beyond your ship, the more you dodge: {most} at most. Your chance is shown on the left.", {
          most: percent(evasion.max),
        }),
        isDone: () => driveOf(live).evasion > 0, show: () => ({ ...switchOf("thruster_engine"), look: ".dodge" }),
      },
      {
        text: t("You can leave a battle before its end: click Jump away."),
        why: t("The engines need {seconds} s to get ready, less with someone on the bridge. You win nothing.", { seconds: jumpSeconds }),
        isDone: () => jumpIn(live) !== undefined, show: () => ({ click: ".escape" }),
      },
    ];
  },
};
