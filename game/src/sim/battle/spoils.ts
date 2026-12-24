import combat from "../../data/combat.json";
import { isStanding, type LiveShip, store } from "../live";
import { Random } from "../random";
import type { Battle, Spoils } from "./battle";

/** Mean tier of the machines that a ship was built with. */
const tierOf = ({ machines }: LiveShip) => machines.reduce((sum, m) => sum + (m.object.tier ?? 1), 0) / Math.max(1, machines.length);

/** What is left on a ship that has lost. */
export function spoilsOf(live: LiveShip): Spoils {
  const { scrapPerTier, spread } = combat.spoils, mean = scrapPerTier * tierOf(live);
  const whole = live.machines.filter((m) => m.state.structure > 0 && m.tiles.every((t) => isStanding(live, t.position)));
  return {
    components: [...new Set(whole.map((m) => m.object.id))].sort(),
    scrap: Math.max(1, Math.round(new Random(live.state.seed).around(mean, mean * spread))),
  };
}

/** The winner takes one component, or the scrap, once. Returns why it is refused, or nothing. */
export function claim({ end, fighters }: Battle, choice: "scrap" | { component: string }): string | undefined {
  if (!end) return "The battle is not over";
  const { spoils, winner } = end;
  if (spoils.taken) return "Already taken";
  if (choice === "scrap") {
    const lost = store(fighters[winner]!.live, "scrap", spoils.scrap);
    spoils.taken = { scrap: spoils.scrap - lost, lost };
    return undefined;
  }
  if (!spoils.components.includes(choice.component)) return "Not on the enemy ship";
  spoils.taken = { component: choice.component };
  return undefined;
}
