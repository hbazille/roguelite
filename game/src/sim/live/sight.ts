import { isWorking, specNow } from "./energy";
import type { LiveShip } from "./live";

/** What sensors show of another ship, step by step. Each one also shows those before it. */
export enum Sight {
  /** The hull, the floor, and where the machines are: gray tiles, all the same. */
  Outside,
  /** Which machines they are, in color. */
  Machines,
  /** Walls, doors, crew, air, fires and breaches. */
  Inside,
  /** What the machines are doing. */
  Actions,
  /** The damage, and what stops each machine. */
  States,
}

/** What a ship sees of the others: its best sensors count alone. */
export const sightOf = (live: LiveShip): Sight =>
  Math.min(Sight.States, Math.max(Sight.Outside, ...live.machines.map((m) => m.spec.sight && isWorking(live, m) ? specNow(m).sight! : 0)));
