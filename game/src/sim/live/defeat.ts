import { isReactor } from "../objects";
import { isAlive } from "./health";
import type { LiveShip } from "./live";
import { t } from "../../text";

/** Its reactor has exploded: the ship is lost, with all that could be taken on it. */
export const isBlownUp = (live: LiveShip) => live.machines.some((m) => isReactor(m.object) && m.state.structure <= 0);

/** Why a ship has lost, or nothing: its reactor is destroyed, or nobody is left. */
export function defeatOf(live: LiveShip): string | undefined {
  if (isBlownUp(live)) return t("Reactor destroyed");
  return live.crew.length && !live.crew.some(isAlive) ? t("Crew dead") : undefined;
}
