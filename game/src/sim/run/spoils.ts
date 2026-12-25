import { fill } from "../live";
import { setAside, slotsOn } from "./hold";
import type { Run } from "./run";

/** What a winner takes on the enemy: one or the other. */
export type Reward = "scrap" | { component: string };

/** Takes one component of the last enemy, or its scrap. The scrap that does not fit is lost; a component without room waits on the dock. */
export function claim(run: Run, reward: Reward): Run {
  const { spoils, ship, objects } = run;
  if (!spoils) return run;
  if (reward === "scrap") return { ...run, hold: fill(run.hold, "scrap", spoils.scrap, slotsOn(ship, objects)), spoils: undefined };
  const { component } = reward;
  return spoils.components.includes(component) ? setAside({ ...run, spoils: undefined }, component) : run;
}

/** How much of the scrap of the last enemy has room in the storage. */
export const scrapThatFits = (run: Run) => (claim(run, "scrap").hold.scrap ?? 0) - (run.hold.scrap ?? 0);
