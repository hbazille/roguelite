import { setAside, slotsOn, stockUp } from "./hold";
import type { Run } from "./run";

/** What a winner takes on the enemy: one or the other. */
export type Reward = "scrap" | { component: string };

/** Takes one component of the last enemy, which goes to the reserve, or its scrap, with as many of its missiles and drones as the storages can hold. */
export function claim(run: Run, reward: Reward): Run {
  const { spoils, hold, ship, objects } = run;
  if (!spoils) return run;
  const next = { ...run, spoils: undefined };
  if (reward === "scrap") return { ...next, hold: stockUp({ ...hold, scrap: (hold.scrap ?? 0) + spoils.scrap }, spoils.ammo, slotsOn(ship, objects)) };
  return spoils.components.includes(reward.component) ? setAside(next, reward.component) : run;
}
