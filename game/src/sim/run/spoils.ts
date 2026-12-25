import { setAside } from "./hold";
import type { Run } from "./run";

/** What a winner takes on the enemy: one or the other. */
export type Reward = "scrap" | { component: string };

/** Takes one component of the last enemy, which goes to the reserve, or its scrap. */
export function claim(run: Run, reward: Reward): Run {
  const { spoils, hold } = run;
  if (!spoils) return run;
  const next = { ...run, spoils: undefined };
  if (reward === "scrap") return { ...next, hold: { ...hold, scrap: (hold.scrap ?? 0) + spoils.scrap } };
  return spoils.components.includes(reward.component) ? setAside(next, reward.component) : run;
}
