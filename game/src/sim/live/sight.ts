import { isWorking, specNow } from "./energy";
import type { LiveShip } from "./live";

/** What sensors show of another ship, step by step. Each one also shows those before it. */
export enum Sight {
  /** The hull and the floor. */
  Outside,
  /** Where the machines are: gray tiles, all the same. */
  Places,
  /** The machines themselves, and all that happens to them: damage, fire, ions, hacking, what they are doing. */
  Machines,
  /** The floor in color, the walls and the doors. */
  Inside,
  /** Everything: also the crew, the air, and what happens to the other tiles, the walls and the doors. */
  All,
}

/** What a ship sees of the others: its best sensors count alone. */
export const sightOf = (live: LiveShip): Sight =>
  Math.min(Sight.All, Math.max(Sight.Outside, ...live.machines.map((m) => m.spec.sight && isWorking(live, m) ? specNow(m).sight! : 0)));
