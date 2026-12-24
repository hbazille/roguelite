import { isWorking, specNow } from "./energy";
import type { LiveShip } from "./live";

/** What sensors show of another ship, step by step. Each one also shows those before it. */
export enum Sight {
  /** The hull and the floor. */
  Outside,
  /** Where the machines are. */
  Places,
  /** Which machines they are. */
  Natures,
  /** Walls, doors, fires, breaches, and what the machines are doing. */
  Inside,
  /** The damage, and what stops each machine. */
  States,
}

/** What a ship sees of the others: its best sensors count alone. */
export const sightOf = (live: LiveShip): Sight =>
  Math.min(Sight.States, Math.max(Sight.Outside, ...live.machines.map((m) => m.spec.sight && isWorking(live, m) ? specNow(m).sight! : 0)));
