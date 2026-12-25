import { isWorking, specNow } from "./energy";
import type { LiveShip } from "./live";

/** What sensors show of another ship, step by step. Each one also shows those before it. */
export enum Sight {
  /** The hull and the floor. */
  Outside,
  /** Where the machines are: gray tiles, all the same. */
  Places,
  /** The machines themselves, in gray. */
  Machines,
  /** The machines in color, the walls and the doors. */
  Inside,
  /** Everything: crew, air, fires, breaches, damage, what the machines are doing and what stops them. */
  All,
}

/** What a ship sees of the others: its best sensors count alone. */
export const sightOf = (live: LiveShip): Sight =>
  Math.min(Sight.All, Math.max(Sight.Outside, ...live.machines.map((m) => m.spec.sight && isWorking(live, m) ? specNow(m).sight! : 0)));
