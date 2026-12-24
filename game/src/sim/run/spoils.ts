import { fill } from "../live";
import { slotsOn, withOneMore } from "./hold";
import type { Run } from "./run";

/** Takes one component of the last enemy, or its scrap. What does not fit is lost. Returns the same run when a component has no room. */
export function claim(run: Run, choice: "scrap" | { component: string }): Run {
  const { spoils, ship, objects } = run;
  if (!spoils) return run;
  if (choice === "scrap") return { ...run, hold: fill(run.hold, "scrap", spoils.scrap, slotsOn(ship, objects)), spoils: undefined };
  const hold = spoils.components.includes(choice.component) ? withOneMore(run, choice.component) : undefined;
  return hold ? { ...run, hold, spoils: undefined } : run;
}
