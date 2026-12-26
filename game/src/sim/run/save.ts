import { type Objects, objectOf } from "../objects";
import { readShip } from "../ship";
import type { Run } from "./run";
import { nextBattle } from "./trip";

/** Where a run can be taken up again: at the start of a battle, or in the shipyard. */
export interface Stop {
  run: Run;
  isDocked: boolean;
}

/** A stop as plain data, to be written in a file. The objects are those of the game: they are not kept. */
export interface Packed {
  run: Omit<Run, "objects">;
  isDocked: boolean;
}

export const pack = ({ run: { objects, ...run }, isDocked }: Stop): Packed => ({ run, isDocked });

/** The stop from its data, or nothing when this version of the game cannot go on from there. */
export function unpack({ run: packed, isDocked }: Packed, objects: Objects): Stop | undefined {
  try {
    const run: Run = { objects, ...packed }, { reserve, shop = [], spoils } = run;
    const known = [...Object.keys(reserve), ...shop.filter((o) => o.kind === "component").map((o) => o.id), ...spoils?.components ?? []];
    known.forEach((id) => objectOf(objects, id));
    nextBattle(run); // reads the rest
    return readShip(JSON.stringify(run.ship), objects) && { run, isDocked };
  } catch {
    return undefined;
  }
}
