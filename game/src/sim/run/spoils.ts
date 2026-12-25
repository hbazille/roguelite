import { abandon, isFull, setAside, slotsOn, stockUp } from "./hold";
import type { Run } from "./run";

/** What a winner takes on the enemy: one or the other. `instead`: the component of the reserve to leave behind, when it is full. */
export type Reward = "scrap" | { component: string; instead?: string };

/** Takes one component of the last enemy, which goes to the reserve, or its scrap, with as many of its missiles and drones as the storages can hold. */
export function claim(run: Run, reward: Reward): Run {
  const { spoils, hold, ship, objects } = run;
  if (!spoils) return run;
  const next = { ...run, spoils: undefined };
  if (reward === "scrap") return { ...next, hold: stockUp({ ...hold, scrap: (hold.scrap ?? 0) + spoils.scrap }, spoils.ammo, slotsOn(ship, objects)) };
  const { component, instead } = reward, left = instead ? abandon(next, instead) : next;
  // Without anything left behind, a full reserve refuses.
  if (!spoils.components.includes(component) || left === next && isFull(run.reserve)) return run;
  return setAside(left, component);
}
