import combat from "../../data/combat.json";
import { isBridge } from "../objects";
import { isWorking, totalOf } from "./energy";
import type { LiveShip } from "./live";

export interface Drive {
  /** Tiles that the engines can carry, and tiles of the ship. */
  carried: number;
  tiles: number;
  /** Why the ship cannot jump. Nothing when it can. */
  grounded?: string;
  /** Odds to dodge what can be dodged, from 0 to 1. */
  evasion: number;
}

/** What the engines do for the ship. Without someone to steer at the bridge, nothing. */
export function driveOf(live: LiveShip): Drive {
  const carried = totalOf(live, "carries"), tiles = [...live.tiles.values()].filter((t) => t.state.structure > 0 && t.state.linked).length;
  const isSteered = live.machines.some((m) => isBridge(m.object) && isWorking(live, m));
  const grounded = !isSteered ? "No bridge" : !carried ? "No engine" : carried < tiles ? "Too heavy" : undefined;
  // What the engines could carry on top of the ship, counted in ships of this size. As it was built: losing tiles never helps.
  const spare = Math.max(0, carried / live.tiles.size - 1), { perSpareShip, max } = combat.evasion;
  return { carried, tiles, grounded, evasion: grounded ? 0 : Math.min(max, spare * perSpareShip) };
}

/** Gets ready to jump away, or stays. Returns why it is refused, or nothing. */
export function prepareJump(live: LiveShip, on: boolean): string | undefined {
  const { grounded } = driveOf(live);
  if (on && grounded) return `No jump: ${grounded.toLowerCase()}`;
  live.state.jump = on ? live.state.jump ?? 0 : undefined;
  return undefined;
}

/** The jump gets ready as long as the ship can do it. */
export function chargeJump(live: LiveShip, seconds: number) {
  const { state } = live;
  if (state.jump === undefined) return;
  if (driveOf(live).grounded) {
    state.jump = undefined;
    live.events.push({ type: "grounded" });
  } else state.jump += seconds;
}

/** Seconds before the ship is gone. Nothing when it stays. */
export const jumpIn = ({ state }: LiveShip) => state.jump === undefined ? undefined : Math.max(0, combat.jumpSeconds - state.jump);
