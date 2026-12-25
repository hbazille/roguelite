import { energyOf, isSwitchedOn, statusOf } from "./energy";
import type { LiveShip, Machine } from "./live";

/**
 * Machines of one kind, whatever their tiers, are run as one: their energy is a gauge. Returns those to have on at its next step:
 * the smallest one above that the reserve allows, or none of them once it cannot go higher.
 */
export function stepUp(live: LiveShip, machines: readonly Machine[]): Machine[] {
  // A reactor takes nothing: each one counts for one, without limit.
  const costOf = (some: readonly Machine[]) => some.reduce((sum, { spec }) => sum + (spec.needs ?? 1), 0), { given, used } = energyOf(live);
  const usable = machines.filter((m) => !["no floor", "broken", "cut off"].includes(statusOf(live, m)));
  const now = costOf(usable.filter((m) => isSwitchedOn(live, m) && (m.state.powered || !m.spec.needs)));
  const most = machines.some((m) => m.spec.needs) ? given - used + now : Infinity;
  // Every way to choose some of them. At the same cost, someone at work must count: their machine comes first.
  const choices = usable.toSorted((a, b) => Number(b.state.manned) - Number(a.state.manned))
    .reduce<Machine[][]>((sets, machine) => [...sets, ...sets.map((set) => [...set, machine])], [[]]);
  const higher = choices.filter((set) => costOf(set) > now && costOf(set) <= most);
  return higher.reduce<Machine[]>((best, set) => !best.length || costOf(set) < costOf(best) ? set : best, []);
}
