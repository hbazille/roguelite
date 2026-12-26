import cargo from "../../../data/cargo.json";
import combat from "../../../data/combat.json";
import components from "../../../data/components.json";
import crew from "../../../data/crew.json";
import run from "../../../data/run.json";
import { PRICES, RESERVE_SIZE } from "../../../sim/run";
import { t, translate } from "../../../text";
import { percent } from "../../controls/facts";
import { sign } from "../../controls/signs";
import { row, type ShipPage, TIER_NAMES } from "./page";

const { fire, spoils } = combat, { shop } = run, seconds = (count: number) => t("{seconds} s", { seconds: count });
/** Someone alone in a room without air, or in the flames. */
const lastsFor = (hurt: number) => Math.round(crew.health / hurt);

/** What happens on the ship: the crew, damage, fire and air, and between two battles. */
export const LIFE: ShipPage[] = [
  {
    id: "crew", name: t("Crew"), image: () => sign("crew"),
    about: t("They make your machines stronger, repair them, and put out the fires. Without them, the ship is lost."),
    sections: [
      {
        title: t("Give orders"), lines: [
          t("Click someone, then the machine or the tile where they must go."),
          t("Someone who works on a machine gives it 1 more level. They only work on the one that you chose."),
          t("They walk on the tiles without a machine, and go through doors, never through walls."),
          t("They use a machine from a free tile beside it, even through a door."),
          t("After a jump, everyone is still where you left them, at the same work."),
          t("A ship has one person for {tiles} tiles, {least} at least and {most} at most. It has room for {spare} more, from the shop.",
            { tiles: crew.tilesPerMember, least: crew.least, most: crew.most, spare: crew.spare }),
        ],
      },
      {
        title: t("What they do by themselves"),
        lines: [t("A fire under their feet comes first. At their machine, they only take care of it. With none, they handle what is beside them:")],
        table: {
          head: [t("In this order"), t("How long")], rows: [
            [t("1. Put out a fire, on a whole machine at once"), seconds(crew.fire.seconds)],
            [t("2. Close a breach"), seconds(crew.breachSeconds)],
            [t("3. Lay a lost tile again"), seconds(crew.floorSeconds)],
            [t("4. Mend the floor under a machine, then the machine"), t("{seconds} s for each point", { seconds: (1 / crew.mendPerSecond).toFixed(1) })],
            [t("5. Work on the machine that you chose"), "–"],
          ],
        },
      },
      {
        title: t("Health"), lines: [
          t("Everyone has {health} health. It only comes back beside an infirmary, or after the battle.", { health: crew.health }),
          t("The dead do not come back. You can hire someone else in the shop."),
        ],
        table: {
          head: [t("What hurts them"), t("Health lost")], rows: [
            [t("Putting out a fire, or standing in it"), t("{count} per second", { count: crew.fire.hurt })],
            [t("Less than {least} of oxygen", { least: percent(crew.air.least) }), t("{count} per second", { count: crew.air.hurt })],
            [t("A laser on their tile"), t("{count} for each point of damage", { count: components.weapon_laser.shot.hurtsCrew })],
            [t("Their tile is destroyed, with no other one beside"), t("Everything")],
          ],
        },
      },
    ],
    tips: [t("Someone on the bridge flees sooner, someone on a laser gets through a shield: move them during the battle.")],
    see: ["life_infirmary", "damage", "levels"],
  },
  {
    id: "damage", name: t("Damage and repairs"), image: () => sign("damage"),
    about: t("Each machine and each tile has its own points of structure. The ship has none of its own."),
    sections: [
      {
        title: t("What each weapon breaks"), table: {
          head: ["", t("Machines"), t("Floor"), t("Crew")], rows: [
            [t("Ion"), t("Turns them off"), "–", "–"],
            [t("Laser"), t("Yes"), "–", t("Yes")],
            [t("Missile"), t("Yes"), t("Yes"), "–"],
            [t("Fire"), t("Slowly"), "–", t("Slowly")],
          ],
        },
      },
      {
        title: t("A damaged machine"), lines: [
          t("It stops, even for one point lost, until it is completely repaired. It then starts again by itself."),
          t("Only the reactor goes on, but nobody can repair it."),
          t("At 0, it is broken: it can still be repaired, but the winner cannot take it."),
          t("The crew repairs any machine that still has a tile of its floor."),
          t("After the battle, everything is repaired for free, but the lost tiles must be bought again."),
        ],
      },
    ],
    see: ["crew", "tiles", "hazards"],
  },
  {
    id: "hazards", name: t("Fire and air"), image: () => sign("life_extinguisher"),
    about: t("Two dangers that spread from tile to tile, long after the shot."),
    sections: [
      {
        title: t("Fire"), lines: [
          t("Lasers start it. It burns on any tile, even under a machine, and spreads to the tiles beside it."),
          t("A machine on fire loses {points} points per second, however many of its tiles burn.", { points: fire.damage }),
          t("It hurts whoever stands in it, or puts it out by hand."),
          t("Left alone, it goes out by itself after {seconds} s on each tile.", { seconds: fire.lasts }),
        ],
        table: {
          head: [t("How to put it out"), t("How long")], rows: [
            [t("An extinguisher, on its effect tiles"), seconds(fire.extinguishSeconds)],
            [t("Without air: a door open in the hull"), seconds(fire.airlessSeconds)],
            [t("Someone of the crew, on a tile or a whole machine"), seconds(crew.fire.seconds)],
          ],
        },
      },
      {
        title: t("Air"), lines: [
          t("Each tile has its own air. It flows to the tiles beside it, but not through walls nor closed doors."),
          t("Under {least} of oxygen, the crew loses health.", { least: percent(crew.air.least) }),
          t("Someone without air dies in about {seconds} s.", { seconds: lastsFor(crew.air.hurt) }),
          t("Breach: a missile can pierce a tile. Its air leaks out until someone closes it."),
          t("Lost tile: all the rooms open on the hole lose their air, much faster."),
        ],
      },
    ],
    tips: [t("Close the doors around a hole: the rest of the ship keeps its air.")],
    see: ["life_extinguisher", "life_oxygen", "walls"],
  },
  {
    id: "journey", name: t("Between two battles"), image: () => sign("scrap"),
    about: t("Take your reward, buy, build, then jump to an enemy a little stronger."),
    sections: [
      {
        title: t("The reward"), lines: [
          t("If you killed the crew, choose one: a component that is not broken, or scrap. Never the reactor."),
          t("The scrap: about {scrap} for each tier of the ship, with {part} of its missiles and drones if you have the slots.",
            { scrap: spoils.scrapPerTier, part: percent(spoils.ammo) }),
          t("You also find about {money} money for each tier, whatever you choose.", { money: spoils.moneyPerTier }),
          t("If its reactor exploded, there is nothing."),
        ],
      },
      {
        title: t("Building, with scrap"), lines: [t("What you have just built can be taken back for the same price.")],
        table: {
          head: [t("Scrap"), ...TIER_NAMES], rows: [
            row(t("A tile"), () => PRICES.tile),
            row(t("A wall"), (tier) => PRICES.wall * tier),
            row(t("A door"), (tier) => PRICES.door * tier),
            row(t("The whole hull, from the tier below"), (tier) => PRICES.hull[tier - 1] || "–"),
          ],
        },
      },
      {
        title: t("The shop, with money"), lines: [
          t("It changes at each jump. Its components have the tier of the next enemy."),
          t("{odds} of the time, one of them is a tier above.", { odds: percent(shop.components.betterOdds) }),
        ],
        table: {
          head: [t("To buy"), t("Money"), t("Stock")], rows: [
            ...shop.items.map(({ id, price, left }) => [translate(cargo[id as "rocket" | "drone"].name), String(price), String(left)]),
            [t("Someone for the crew"), String(shop.crew.price), String(shop.crew.count)],
            [t("A component"), t("{price} for each tier", { price: shop.components.pricePerTier }), String(shop.components.count)],
          ],
        },
      },
      {
        title: t("Reserve and storage"), lines: [
          t("The reserve holds the components that are not on your ship: bought, won, removed, or left without any floor."),
          t("It has room for {count}, and follows you at each jump. When it is full, you can neither buy a component nor remove one.", { count: RESERVE_SIZE }),
          t("To make room, place a component on the ship, or leave one behind: it is lost. A reward can take the place of one of them."),
          t("The storage only holds missiles and drones, one in each slot."),
        ],
      },
      {
        title: t("The jump"), lines: [
          t("Your engines must carry all your tiles, and every machine needs all its floor."),
          t("What is no longer linked to the bridge is left behind: move it, or put it in the reserve first."),
        ],
      },
      {
        title: t("Stop and come back later"), lines: [
          t("The arcade game is saved by itself: at the start of each battle, then at each change that you make in the shipyard."),
          t("On the title, {button} brings you back there. A battle that you left starts again from its beginning.", { button: t("Resume the arcade game") }),
          t("There is only one saved game: a new one replaces it. When your ship is lost, it is erased."),
        ],
      },
    ],
    see: ["thruster_engine", "nerve_storage", "tiles"],
  },
];
