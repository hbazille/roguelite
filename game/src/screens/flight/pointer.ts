import { jobAt, type LiveShip, type Member, type Task } from "../../sim/live";
import { key, type Position, seatOf } from "../../sim/ship";
import { imageUrl } from "../../view/objects";

/** The image that says what someone will do. */
const SIGNS: Record<Task, string> = {
  idle: "walk", walks: "walk", "fights a fire": "fire", "closes a breach": "weld", "lays the floor": "weld", repairs: "repair", works: "work", dead: "no",
};

/** A pointer drawn in art/. `x`, `y`: the point aimed at in its image, as in art/kit/cursor.py. */
const pointer = (name: string, x = 4, y = 4) => `url("${imageUrl(`cursor_${name}.png`)}") ${x} ${y}, crosshair`;

/** While a target is chosen on the enemy. */
export const AIM = pointer("aim", 16, 16);

/** What the chosen person would do on a tile. */
export function pointerFor(live: LiveShip, member: Member, at: Position): string {
  const task = jobAt(live, member, at), machine = live.machineOn.get(key(...at));
  const isSeat = task === "works" && machine && seatOf(machine.object, machine.placed);
  return pointer(isSeat ? "pilot" : SIGNS[task ?? "dead"]);
}
