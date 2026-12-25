import combat from "../../data/combat.json";
import { chance, isAlive, type LiveShip, statusOf } from "../live";
import { type Battle, giveIn } from "./battle";
import { ransomOf } from "./spoils";
import { canHurt } from "./targets";

/** All its weapons that can damage are broken, or too many dead. One that is only damaged will shoot again. */
function isLosing(live: LiveShip) {
  const guns = live.machines.filter((m) => canHurt(live, m) && !["broken", "no floor", "cut off"].includes(statusOf(live, m)));
  return !guns.length || live.crew.filter((m) => isAlive(m)).length <= live.crew.length * combat.giveUp.crew;
}

/** When it is losing, it may offer to pay for its life, once. If the other one refuses, it tries to jump away until the end. */
export function flee(battle: Battle, by: number) {
  const fighter = battle.fighters[by]!, { live } = fighter, { after, odds } = combat.giveUp;
  if (fighter.lastStand === "flee" && live.state.jump === undefined) giveIn(battle, by, { do: "jump", on: true });
  if (fighter.lastStand || live.state.seconds <= after || !isLosing(live)) return;
  // Some fight to the end, but not with bare hands.
  const isHelpless = !live.machines.some((m) => canHurt(live, m));
  fighter.lastStand = isHelpless || chance(live, odds) ? "flee" : "fight";
  if (fighter.lastStand === "fight") return;
  battle.offer = { by, ransom: ransomOf(live) };
  // Between two captains, money is always welcome.
  if (battle.fighters[1 - by]!.isCaptain) giveIn(battle, 1 - by, { do: "answer", accept: true });
}
