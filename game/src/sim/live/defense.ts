import combat from "../../data/combat.json";
import type { Position, Shot, Side } from "../ship";
import { chance } from "./chance";
import { landingOf, strike } from "./damage";
import { driveOf } from "./drive";
import { shootDown } from "./drones";
import type { LiveShip } from "./live";
import { t } from "../../text";

/** A shot on its way to a ship. */
export interface Coming {
  readonly shot: Shot;
  /** The tile it is aimed at, and the side it flies to. */
  readonly aim: { readonly position: Position; readonly toward: Side };
  /** Seconds before it lands. */
  left: number;
  /** What the ship did against it, once it was close. */
  answer?: Answer;
}

interface Answer {
  isDodged: boolean;
  /** Part of the shot that the drones destroy, from 0 to 1. */
  part: number;
  /** The shots of the drones have reached it. */
  isDone: boolean;
}

/** The engines dodge it, or else the drones shoot at it. */
function answerTo(live: LiveShip, { shot, aim, left }: Coming, position: Position): Answer {
  if (shot.canBeDodged && chance(live, driveOf(live).evasion)) return { isDodged: true, part: 0, isDone: true };
  const { drones, part } = shot.canBeShotDown ? shootDown(live, shot.canBeShotDown) : { drones: [], part: 0 }, { to } = combat.interception;
  if (drones.length) live.events.push({ type: "guarded", position, toward: aim.toward, drones, seconds: Math.max(0, left - to), left: to });
  return { isDodged: false, part, isDone: !part };
}

/** A shot comes closer: the ship defends itself, then takes it. To call when `left` changes. Returns true once nothing is left of the shot. */
export function approach(live: LiveShip, coming: Coming): boolean {
  const { shot, aim: { position: aimed, toward }, left } = coming, { from, to } = combat.interception;
  const [position] = landingOf(live, shot, aimed, toward);
  // It flies through what is no longer there.
  if (!position || left > from) return left <= 0;
  const answer = coming.answer ??= answerTo(live, coming, position), isDestroyed = answer.part >= 1;
  if (left <= to && !answer.isDone) {
    answer.isDone = true;
    const place = { position, toward, shot, left: to };
    live.events.push(isDestroyed ? { type: "shot down", ...place } : { type: "resisted", ...place, part: answer.part });
  }
  if (isDestroyed) return answer.isDone;
  if (left > 0) return false;
  if (answer.isDodged) live.events.push({ type: "dodged", position, shot });
  // What the drones did not destroy does all its damage.
  else strike(live, shot, aimed, toward);
  return true;
}

/** A shot aimed at a tile reaches the ship at once, as defense.ts and docs/weapons.md say. Returns why it cannot, or nothing. `toward`: where it flies. */
export function hit(live: LiveShip, shot: Shot, position: Position, toward: Side = "south"): string | undefined {
  if (!landingOf(live, shot, position, toward).length) return t("Nothing left here");
  approach(live, { shot, aim: { position, toward }, left: 0 });
  return undefined;
}
