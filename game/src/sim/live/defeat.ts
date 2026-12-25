import { isAlive } from "./health";
import type { LiveShip } from "./live";
import { t } from "../../text";

/** Why a ship has lost, or nothing: none of its reactors is left, or nobody. */
export function defeatOf(live: LiveShip): string | undefined {
  const reactors = live.machines.filter((m) => m.spec.gives);
  if (live.crew.length && !live.crew.some(isAlive)) return t("Crew dead");
  return reactors.length && reactors.every((m) => m.state.structure <= 0) ? t("Reactor destroyed") : undefined;
}
