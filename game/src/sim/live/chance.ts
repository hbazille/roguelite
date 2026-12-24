import { Random } from "../random";
import type { LiveShip } from "./live";

/** One of a list, by chance. */
export function pickOne<T>({ state }: LiveShip, list: readonly T[]): T {
  const random = new Random(state.seed), picked = random.pick(list);
  state.seed = random.state;
  return picked;
}

/** True with these odds, from 0 to 1. Always the same for the same battle. */
export function chance({ state }: LiveShip, odds: number): boolean {
  const random = new Random(state.seed), happens = random.chance(odds);
  state.seed = random.state;
  return happens;
}
