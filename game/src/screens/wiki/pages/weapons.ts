import combat from "../../../data/combat.json";
import components from "../../../data/components.json";
import { droneShareOf, floorShareOf } from "../../../sim/live";
import { TIERS } from "../../../sim/objects";
import { SHIELD_MAX } from "../../../sim/ship";
import { t } from "../../../text";
import { percent } from "../../controls/facts";
import { type Page, row } from "./page";

const { weapon_laser: laser, weapon_rocket: rocket, weapon_drone_bay: bay } = components, seconds = combat.ionSeconds;

export const WEAPONS: Page[] = [
  {
    id: "weapon_laser", about: t("The main source of damage: a beam that never misses, but that a shield weakens."),
    sections: [
      {
        title: t("How it works"), lines: [
          t("It hits the tile you choose, then the next ones in a line, toward the side with the most machines."),
          t("It damages the machine on each tile, and the crew there: {health} health for each point of damage.", { health: laser.shot.hurtsCrew }),
          t("On each tile that it hits, it has {odds} chance to start a fire.", { odds: percent(laser.shot.fire) }),
          t("It never destroys the floor. On a tile without a machine, it only hurts people."),
          t("It cannot be dodged nor shot down, and it needs no ammunition: keep at least one."),
        ],
      },
      {
        title: t("Against a shield"),
        lines: [t("Each active level takes 1 power from the laser. The shield loses nothing: a laser never lowers it.")],
        table: {
          head: [t("Shield"), ...TIERS.map((tier) => t("Laser T{tier}", { tier }))],
          rows: Array.from({ length: SHIELD_MAX + 1 }, (_, level) =>
            row(level ? t("Level {level}", { level }) : t("No shield"), (tier) => Math.max(0, laser.shot.damage[tier - 1]! - level))),
        },
      },
    ],
    tips: [
      t("Stopped by a shield? Turn it off with ions, or send someone to work on the laser: 1 more level."),
      t("To take the ship whole, aim at the crew. Your sensors must be of level 4 to see it."),
    ],
    see: ["weapon_ion", "shield_generator", "hazards"],
  },
  {
    id: "weapon_ion", about: t("It breaks nothing, but turns off the shield, then the machines, for a short time."),
    sections: [{
      title: t("How it works"), lines: [
        t("The shield stops the shot, and loses 1 level for {seconds} s. The level then comes back by itself.", { seconds }),
        t("Once the shield is down, it takes 1 level from the machine on the chosen tile, for the same time."),
        t("It does nothing to a reactor: it is immune."),
        t("A machine at level 0 stops. It keeps its energy, and starts again by itself."),
        t("Example: 3 shots against a shield of level 1 turn the shield off, then take 2 levels from the machine."),
        t("It cannot be dodged nor shot down, and it needs no ammunition."),
      ],
    }],
    tips: [
      t("Shoot an ion and a laser together: the ion lands first, and the laser gets through."),
      t("Without a shield to turn off, aim at the bridge: the ship no longer dodges your missiles."),
    ],
    see: ["shield_generator", "weapon_laser", "levels"],
  },
  {
    id: "weapon_rocket", about: t("It ignores the shield, and nothing else destroys the floor. But it needs missiles, and can be stopped."),
    sections: [
      {
        title: t("How it works"), lines: [
          t("A launcher fires one missile at a time, and takes it from the storage. A better launcher fires a better missile."),
          t("Choose a tile, then the side the missile comes from. It flies straight in from the edge of the ship."),
          t("It explodes on the first tile on its way. The next missile goes through the hole, and hits the tile behind."),
          t("It damages the machine, and apart, the floor under it."),
          t("It has {odds} chance to open a breach where it explodes.", { odds: percent(rocket.shot.breach) }),
          t("Strong engines can dodge it, and drones can shoot it down."),
        ],
      },
      {
        title: t("Part of a tile destroyed by one missile"), lines: [t("The floor has the tier of the hull.")],
        table: {
          head: [t("Missile"), ...TIERS.map((tier) => t("Hull T{tier}", { tier }))],
          rows: TIERS.map((missile) => row(`T${missile}`, (hull) => `${floorShareOf(missile, hull) * 100}%`)),
        },
      },
    ],
    tips: [
      t("Someone who works on the launcher makes its missile one tier better."),
      t("Two launchers that shoot together often get past the drones."),
    ],
    see: ["tiles", "weapon_drone_bay", "thruster_engine", "nerve_storage"],
  },
  {
    id: "weapon_drone_bay", about: t("Its drones protect your ship: they shoot down the missiles by themselves."),
    sections: [
      {
        title: t("How it works"), lines: [
          t("Launching takes drones from the storage: one for each level of the bay. They then need no orders."),
          t("The drones that are ready shoot at the missile just before it lands, one after the other, until it is destroyed."),
          t("After its shot, a drone needs {seconds} s before the next one.", { seconds: bay.guard.seconds }),
          t("A missile that is not completely destroyed does all its damage."),
          t("While the bay is stopped, its drones wait. If it is switched off or broken, they are lost."),
        ],
      },
      {
        title: t("Shots needed to destroy a missile"), lines: [t("A drone has the level of its bay.")],
        table: {
          head: [t("Drone"), ...TIERS.map((tier) => t("Missile T{tier}", { tier }))],
          rows: TIERS.map((drone) => row(`T${drone}`, (missile) => Math.ceil(1 / droneShareOf(drone, missile)))),
        },
      },
    ],
    tips: [t("Launch your drones at the start of the battle, before the first missile.")],
    see: ["weapon_rocket", "nerve_storage"],
  },
];
