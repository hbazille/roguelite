import combat from "../../data/combat.json";
import { isStanding, type LiveShip } from "../live";
import { Random } from "../random";
import type { Battle, Ransom, Spoils } from "./battle";

/** Mean tier of the machines that a ship was built with. */
const tierOf = ({ machines }: LiveShip) => machines.reduce((sum, m) => sum + (m.object.tier ?? 1), 0) / Math.max(1, machines.length);

/** Scrap and money that follow the tier of a ship, with some chance around it. */
function worthOf(live: LiveShip, { scrapPerTier, moneyPerTier, spread }: typeof combat.ransom): Ransom {
  const random = new Random(live.state.seed), tier = tierOf(live);
  const draw = (perTier: number) => Math.max(1, Math.round(random.around(perTier * tier, perTier * tier * spread)));
  return { scrap: draw(scrapPerTier), money: draw(moneyPerTier) };
}

/** What the winner can take on a ship that has lost: its scrap, or one of a few whole components, drawn by chance. */
export function spoilsOf(live: LiveShip): Spoils {
  const whole = live.machines.filter((m) => m.state.structure > 0 && m.tiles.every((t) => isStanding(live, t.position)));
  const left = [...new Set(whole.map((m) => m.object.id))].sort(), random = new Random(live.state.seed), components: string[] = [];
  while (left.length && components.length < combat.spoils.choices) components.push(...left.splice(random.whole(0, left.length - 1), 1));
  return { components, ...worthOf(live, combat.spoils) };
}

/** What a ship offers for its life. */
export const ransomOf = (live: LiveShip): Ransom => worthOf(live, combat.ransom);

/** What a ship takes from a battle that is over: spoils after a victory, a ransom when the other one paid. */
export function gainsOf({ end }: Battle, who: number): { spoils?: Spoils; ransom?: Ransom } {
  if (!end) return {};
  if ("winner" in end) return end.winner === who ? { spoils: end.spoils } : {};
  return "spared" in end && end.spared !== who ? { ransom: end.ransom } : {};
}

/** If a ship was beaten: not when it jumped away nor when it paid. */
export const isBeaten = ({ end }: Battle, who: number) => !!end && "winner" in end && end.winner !== who;
