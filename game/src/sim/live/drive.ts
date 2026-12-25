import combat from "../../data/combat.json";
import { isBridge } from "../objects";
import { isWorking, levelsWon, totalOf } from "./energy";
import type { LiveShip } from "./live";
import { t } from "../../text";

export interface Drive {
  /** Tiles that the engines can carry, and tiles of the ship. */
  carried: number;
  tiles: number;
  /** Why the ship cannot jump. Nothing when it can. */
  grounded?: string;
  /** Odds to dodge what can be dodged, from 0 to 1. */
  evasion: number;
}

const steering = (live: LiveShip) => live.machines.filter((m) => isBridge(m.object) && isWorking(live, m));

/** What the engines do for the ship. Without someone to steer at the bridge, nothing. */
export function driveOf(live: LiveShip): Drive {
  const carried = totalOf(live, "carries"), tiles = [...live.tiles.values()].filter((t) => t.state.structure > 0 && t.state.linked).length;
  const isSteered = steering(live).length > 0;
  const grounded = !isSteered ? t("No bridge") : !carried ? t("No engine") : carried < tiles ? t("Too heavy") : undefined;
  // What the engines could carry on top of the ship, counted in ships of this size. As it was built: losing tiles never helps.
  const spare = Math.max(0, carried / live.tiles.size - 1), { perSpareShip, max } = combat.evasion;
  return { carried, tiles, grounded, evasion: grounded ? 0 : Math.min(max, spare * perSpareShip) };
}

/** Gets ready to jump away, or stays. Returns why it is refused, or nothing. */
export function prepareJump(live: LiveShip, on: boolean): string | undefined {
  const { grounded } = driveOf(live);
  if (on && grounded) return t("No jump: {reason}", { reason: grounded.toLowerCase() });
  live.state.jump = on ? live.state.jump ?? 0 : undefined;
  return undefined;
}

/** Seconds of jump that pass in one: a pilot in the seat makes it faster. */
const paceOf = (live: LiveShip) => steering(live).some((m) => levelsWon(m) > 0) ? combat.pilotPace : 1;

/** The jump gets ready as long as the ship can do it. */
export function chargeJump(live: LiveShip, seconds: number) {
  const { state } = live;
  if (state.jump === undefined) return;
  if (driveOf(live).grounded) {
    state.jump = undefined;
    live.events.push({ type: "grounded" });
  } else state.jump += seconds * paceOf(live);
}

/** Seconds before the ship is gone. Nothing when it stays. */
export const jumpIn = (live: LiveShip) =>
  live.state.jump === undefined ? undefined : Math.max(0, combat.jumpSeconds - live.state.jump) / paceOf(live);
