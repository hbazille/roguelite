import combat from "../../../data/combat.json";
import components from "../../../data/components.json";
import crew from "../../../data/crew.json";
import { SHIELD_MAX } from "../../../sim/ship";
import { t } from "../../../text";
import { percent, tiles } from "../../controls/facts";
import { type Page, row, TIER_NAMES } from "./page";

const { power_reactor: reactor, shield_generator: shield, thruster_engine: engine, life_oxygen: oxygen } = components;
const { fire, air, evasion } = combat;

/** Tiles of the ship of the example, that one engine of the first tier can just carry. */
const [EXAMPLE] = engine.carries as [number];
const dodge = (carried: number) => percent(Math.min(evasion.max, (carried / EXAMPLE - 1) * evasion.perSpareShip));

/** What makes the ship run and keeps it alive: power, shield, engines, life support. */
export const MACHINES: Page[] = [
  {
    id: "power_reactor", about: t("The heart of the ship: it feeds all the machines. If it is destroyed, the battle is lost."),
    sections: [{
      title: t("How it works"), lines: [
        t("It gives energy to the whole ship, and you share it between your machines. A ship has only one reactor."),
        t("Nobody can work on it, nor repair it during a battle: what it loses is lost until the end."),
        t("Even damaged, it gives all its energy, until it explodes."),
        t("Ions and hacking do nothing to it."),
        t("The crew can still put out its fire, and mend the floor under it."),
        t("A fire that nobody puts out destroys a T1 reactor in {seconds} s.", { seconds: Math.round(reactor.structure[0]! / fire.damage) }),
      ],
    }],
    tips: [
      t("Place it in the middle of the ship: missiles come from the edge, and explode on the first tile."),
      t("When it burns, send someone at once."),
    ],
    see: ["levels", "battle", "hazards"],
  },
  {
    id: "shield_generator", about: t("It covers the whole ship, and weakens or stops the lasers."),
    sections: [{
      title: t("How it works"), lines: [
        t("Each active level takes 1 power from every laser. When nothing is left, the beam stops at the shield."),
        t("Lasers never lower it. Each ion shot that it stops turns off 1 level, for {seconds} s: lightning runs over the shield.",
          { seconds: combat.ionSeconds }),
        t("Missiles go through it, and so does hacking."),
        t("It takes a lot of energy: {energy} for each level.", { energy: shield.needs[0]! }),
        t("A shield never has more than {count} levels, even with several generators.", { count: SHIELD_MAX }),
        t("As any machine, it stops as soon as it is damaged: the whole shield then goes down."),
      ],
    }],
    tips: [t("Someone who works on it adds 1 level, without any more energy.")],
    see: ["weapon_laser", "weapon_ion", "levels"],
  },
  {
    id: "thruster_engine", about: t("It carries the ship from battle to battle. Strong engines also dodge missiles."),
    sections: [
      {
        title: t("Jump"), lines: [
          t("Each engine carries a number of tiles. To jump, your engines must carry all the tiles of your ship."),
          t("In a battle, you can jump away: it takes {seconds} s, and the battle goes on until then.", { seconds: combat.jumpSeconds }),
          t("With someone on the bridge, it only takes {seconds} s.", { seconds: Math.round(combat.jumpSeconds / combat.pilotPace) }),
          t("The jump stops if the bridge stops, or if the engines can no longer carry the ship."),
          t("After you jump away, nobody has won: there is nothing to take."),
        ],
      },
      {
        title: t("Dodge"), lines: [
          t("What the engines can carry on top of the ship helps to dodge missiles, never lasers nor ions."),
          t("The ship dodges {odds} of them for each time that they could carry it again, {most} at most.",
            { odds: percent(evasion.perSpareShip), most: percent(evasion.max) }),
          t("Without a bridge that works, it never dodges. Losing tiles does not make it dodge better."),
        ],
        table: {
          head: [t("A ship of {tiles}", { tiles: tiles(EXAMPLE) }), t("Can carry"), t("Dodge")],
          rows: [1, 2, 3, 4].map((count) => [
            count === 1 ? t("1 engine T1") : t("{count} engines T1", { count }), tiles(count * EXAMPLE), dodge(count * EXAMPLE),
          ]),
        },
      },
    ],
    tips: [t("It always faces the stern, with nothing right behind its nozzles.")],
    see: ["nerve_bridge", "weapon_rocket", "journey"],
  },
  {
    id: "life_oxygen", about: t("It makes the air that the crew breathes, everywhere on the ship."),
    sections: [{
      title: t("How it works"), lines: [
        t("It adds air to every tile that holds to the bridge. Several generators add up."),
        t("Under {least} of oxygen, the crew loses health.", { least: percent(crew.air.least) }),
        t("Without any generator, the crew starts to suffer after about {seconds} s.", { seconds: Math.round((1 - crew.air.least) / air.use) }),
        t("It does not close the breaches: a hole empties a room faster than it fills it."),
      ],
      table: {
        head: ["", ...TIER_NAMES],
        rows: [row(t("Fills an empty ship in"), (tier) => t("{seconds} s", { seconds: Math.round(1 / (air.gain * oxygen.oxygen[tier - 1]! - air.use)) }))],
      },
    }],
    tips: [t("When energy is short, you can switch it off for a moment: the air goes down slowly.")],
    see: ["hazards", "crew", "walls"],
  },
  {
    id: "life_infirmary", about: t("It heals the crew around it."),
    sections: [{
      title: t("How it works"), lines: [
        t("It heals everyone on its effect tiles: {health} health per second, out of {all}.", { health: crew.heal, all: crew.health }),
        t("Its effect tiles show in green when it is selected. They reach further with its tier: the whole ship at level 4."),
        t("Nobody has to work on it. Someone who does makes it reach further, but does not heal faster."),
        t("Two infirmaries do not heal the same person faster."),
      ],
    }],
    tips: [t("Send the wounded beside it, then switch it off once everyone is well.")],
    see: ["crew", "levels"],
  },
  {
    id: "life_extinguisher", about: t("It puts out the fires around it, without hurting anybody."),
    sections: [{
      title: t("How it works"), lines: [
        t("It puts out a fire on its effect tiles in {seconds} s. Two of them are twice as fast.", { seconds: fire.extinguishSeconds }),
        t("Its effect tiles show in green when it is selected. They reach further with its tier: the whole ship at level 4."),
        t("It only protects what is within its reach: place it near the reactor and the crew."),
      ],
    }],
    tips: [t("Switch it off when nothing burns, to save its energy.")],
    see: ["hazards", "levels"],
  },
];
