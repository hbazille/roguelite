import combat from "../../../data/combat.json";
import components from "../../../data/components.json";
import { t } from "../../../text";
import type { Page } from "./page";

const { nerve_bridge: bridge, nerve_hacking: station } = components;

export const COMMAND: Page[] = [
  {
    id: "nerve_bridge", about: t("It steers the ship. Every ship has one, and only one."),
    sections: [{
      title: t("How it works"), lines: [
        t("Without a bridge that works, the ship neither jumps nor dodges."),
        t("It adds {count} to the defense against hacking.", { count: bridge.firewall }),
        t("Someone in its seat makes the ship ready to jump sooner: {fast} s instead of {seconds}.",
          { fast: Math.round(combat.jumpSeconds / combat.pilotPace), seconds: combat.jumpSeconds }),
        t("They sit in the machine: what hits this tile hits them."),
        t("The ship is what holds to its bridge. Tiles that are cut off from it stop working."),
      ],
    }],
    tips: [t("An enemy wants to flee? Stop its bridge with ions, or break it.")],
    see: ["thruster_engine", "nerve_hacking", "tiles"],
  },
  {
    id: "nerve_sensors", about: t("They show the enemy ship, step by step."),
    sections: [{
      title: t("How it works"), lines: [
        t("Each level also shows what the ones before it show."),
        t("Only your best sensors count. Someone who works on them gives them 1 more level."),
        t("You can aim at any tile, even one that you do not see: you just do not know what is there."),
      ],
      table: {
        head: [t("Level"), t("What you see")], rows: [
          [t("Without sensors"), t("The hull and the floor, in gray")],
          ["1", t("The tiles where the machines are")],
          ["2", t("Which machines they are, and their state: damaged, on fire, ionized or hacked")],
          ["3", t("The walls and the doors")],
          ["4", t("Everything: the crew, the air, and the damage to the floor, the walls and the doors")],
        ],
      },
    }],
    see: ["battle", "weapon_laser"],
  },
  {
    id: "nerve_hacking", about: t("It takes control of the enemy ship: its doors, then its machines."),
    sections: [{
      title: t("How it works"), lines: [
        t("What counts is your strength, less the defense of the enemy."),
        t("Your strength is the level of your stations, all together. They also defend you, and so does your bridge."),
        t("A station does one action every {seconds} s: a door, or a level of a machine.", { seconds: station.reload }),
        t("A level taken from a machine comes back after {seconds} s. At level 0, the machine stops.", { seconds: combat.hackSeconds }),
        t("The reactor is immune: you can aim at it, but nothing happens."),
      ],
      table: {
        head: [t("Difference"), t("What you can do")], rows: [
          [t("0 or less"), t("Nothing")],
          ["1", t("Open and close its doors, those of the hull too")],
          ["2", t("The doors, and hold 1 level of a machine")],
          ["3", t("The doors, and hold 2 levels, on one machine or two")],
          [t("4 or more"), t("1 more level each time")],
        ],
      },
    }],
    tips: [
      t("Open a door in the hull: the whole room loses its air."),
      t("Hack the enemy station first: its defense goes down."),
    ],
    see: ["nerve_bridge", "walls", "levels"],
  },
  {
    id: "nerve_storage", about: t("It holds your missiles and your drones, and nothing else."),
    sections: [{
      title: t("How it works"), lines: [
        t("Each missile and each drone takes one slot. Scrap, money and components never take any."),
        t("Several storages add up. They fill one after the other."),
        t("Damaged, it keeps what it holds, but gives nothing until it is repaired."),
        t("Broken, it loses everything that it holds."),
        t("It needs neither energy nor anybody."),
      ],
    }],
    tips: [t("Two small storages, far from each other, are safer than a large one.")],
    see: ["weapon_rocket", "weapon_drone_bay", "journey"],
  },
];
