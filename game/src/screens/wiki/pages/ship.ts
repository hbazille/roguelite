import building from "../../../data/building.json";
import combat from "../../../data/combat.json";
import { PRICES } from "../../../sim/run";
import { t } from "../../../text";
import { icon } from "../../controls/icons";
import { row, type ShipPage, TIER_NAMES } from "./page";

const { fire, ransom } = combat, [width, height] = building.board as [number, number];

/** The ship itself, from its floor to its energy. */
export const SHIP: ShipPage[] = [
  {
    id: "battle", name: t("Battle"), image: () => icon("target"),
    about: t("Two ships shoot at each other in real time. You can stop time whenever you want."),
    sections: [
      {
        title: t("Win or lose"), lines: [
          t("A ship is lost when its reactor is destroyed, or when its whole crew is dead."),
          t("Destroy the reactor: it is quicker, but the ship explodes, and nothing is left to take."),
          t("Kill the crew: the ship is yours, and you choose a reward."),
          t("If a ship jumps away, the battle ends: nobody wins, and there is nothing to take."),
        ],
      },
      {
        title: t("Time and orders"), lines: [
          t("A battle starts paused. The space bar stops time and starts it again."),
          t("While time is stopped, you can look around, aim and give all your orders."),
          t("A weapon gets ready by itself, then waits for you. On Auto, it shoots as soon as it is ready."),
          t("Each weapon keeps its own target until you choose another one."),
          t("When a machine stops, it slowly loses what it had charged."),
        ],
      },
      {
        title: t("What works well together"), table: {
          head: [t("Together"), t("Effect")], rows: [
            [t("Ion, then laser"), t("The shield is down: the laser hits with all its power")],
            [t("Missile, then laser"), t("The missile tears the floor off, the laser breaks the machines inside")],
            [t("Several missiles at once"), t("More than the drones can stop")],
            [t("Ion or hacking on the bridge, then missiles"), t("The ship no longer dodges")],
            [t("Hacking, then a breach"), t("With its doors open, the ship loses all its air")],
          ],
        },
      },
      {
        title: t("An enemy that gives up"), lines: [
          t("An enemy that is losing may offer money and scrap for its life."),
          t("It pays about {money} money and {scrap} scrap for each tier of its ship.", { money: ransom.moneyPerTier, scrap: ransom.scrapPerTier }),
          t("If you refuse, it tries to jump away: break its engines or its bridge to keep it there."),
        ],
      },
    ],
    see: ["weapon_laser", "damage", "journey"],
  },
  {
    id: "tiles", name: t("Tiles and hull"), image: () => icon("floor"),
    about: t("The floor of your ship. The machines stand on it, and the crew walks between them."),
    sections: [
      {
        title: t("Building"), lines: [
          t("A new tile touches the ship by at least one side. The whole ship fits in {width} x {height} tiles.", { width, height }),
          t("A machine needs all the tiles of its shape. The better its tier, the more tiles it takes."),
          t("At the same tier, all the shapes of a component are worth the same: only the room they take changes."),
          t("The tip of a weapon and the nozzles of an engine are in space: nothing can be built there, nor right in front."),
          t("To fly, a ship needs a bridge, a reactor, an engine and an oxygen generator."),
          t("A ship has only one bridge, only one reactor, and {count} weapons at most.", { count: building.maxWeapons }),
        ],
      },
      {
        title: t("The hull"), lines: [t("Its tier is also the one of all the floor. You improve it for the whole ship at once, with scrap.")],
        table: {
          head: [t("Hull"), ...TIER_NAMES], rows: [
            row(t("Structure of a tile"), (tier) => combat.floor[tier - 1]!),
            row(t("Scrap, from the tier below"), (tier) => PRICES.hull[tier - 1] || "–"),
          ],
        },
      },
      {
        title: t("Lost tiles"), lines: [
          t("Only missiles destroy the floor."),
          t("A machine that loses a part of its floor stops, until the crew lays it again."),
          t("Once all its floor is gone, it goes to the reserve: you place it again after the battle."),
          t("The machines and the tiles that are cut off from the bridge stop."),
        ],
      },
    ],
    tips: [
      t("What is on the edge takes the missiles, and protects what is behind."),
      t("Lasers hit several tiles in a line: do not put all your precious machines side by side."),
      t("Leave a free tile beside each machine, or nobody can work on it nor repair it."),
    ],
    see: ["walls", "weapon_rocket", "journey"],
  },
  {
    id: "walls", name: t("Walls and doors"), image: () => icon("wall"),
    about: t("They cut the ship into rooms, so that a disaster stays in one of them."),
    sections: [
      {
        title: t("How it works"), lines: [
          t("A wall stops the crew and the air. A door lets the crew through, and only stops the air while it is closed."),
          t("A closed door opens when someone goes through, then closes behind them: neither air nor fire passes."),
          t("Click a door to open or close it, even while time is stopped."),
          t("Both slow fire down, but in the end it goes through. An open door stops nothing."),
          t("The enemy can open your doors by hacking."),
        ],
        table: {
          head: ["", ...TIER_NAMES], rows: [
            row(t("A wall holds a fire for"), (tier) => t("{seconds} s", { seconds: fire.wallSeconds[tier - 1]! })),
            row(t("A door holds a fire for"), (tier) => t("{seconds} s", { seconds: fire.doorSeconds[tier - 1]! })),
          ],
        },
      },
      {
        title: t("A door in the hull"), lines: [
          t("It opens on space. While it is open, all the air of its room goes out: a small room is empty sooner."),
          t("Without air, a fire goes out in {seconds} s.", { seconds: fire.airlessSeconds }),
          t("The crew is hurt there too: call everyone out, then close the inner doors first."),
        ],
      },
    ],
    tips: [t("A small room with a door in the hull is empty in a moment: a fire there goes out without an extinguisher.")],
    see: ["hazards", "nerve_hacking", "crew"],
  },
  {
    id: "levels", name: t("Energy and levels"), image: () => icon("power"),
    about: t("What each machine needs to run, and what makes it stronger or weaker."),
    sections: [
      {
        title: t("Energy"), lines: [
          t("The reactor gives energy, and each machine that is on takes some. You rarely have enough for all of them."),
          t("Switch off what is useless now, and on again later: it costs nothing."),
          t("When energy goes down, the machines that you switched on last stop first."),
        ],
      },
      {
        title: t("Levels"), lines: [
          t("A machine works at the level of its tier: a T2 laser shoots at level 2."),
          t("Someone who works on it adds 1 level, even to a T4. A second person adds nothing more."),
          t("An ion shot takes 1 level for {ion} s, and hacking for {hack} s. At level 0, the machine stops.",
            { ion: combat.ionSeconds, hack: combat.hackSeconds }),
          t("Only the reactor is immune to both."),
        ],
      },
      {
        title: t("Why is it stopped?"), table: {
          head: [t("State"), t("What to do")], rows: [
            [t("off"), t("Switch it on")],
            [t("no energy"), t("Switch another machine off")],
            [t("damaged"), t("Send someone to repair it")],
            [t("broken"), t("Send someone to repair it: it takes longer")],
            [t("no floor"), t("Send someone to lay its floor again")],
            [t("cut off"), t("Lay the tiles that link it to the bridge")],
            [t("in reserve"), t("Place it again after the battle")],
            [`${t("ionized")}, ${t("hacked")}`, t("Wait, or send someone to work on it")],
          ],
        },
      },
    ],
    see: ["power_reactor", "crew", "weapon_ion"],
  },
];
