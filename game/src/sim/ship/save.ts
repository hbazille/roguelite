import { idOf, type Objects, objectOf, TIERS } from "../objects";
import { problems } from "./rules";
import type { Ship } from "./ship";

/** A ship from the text of its file, or nothing when this version of the game cannot read it. */
export function readShip(text: string, objects: Objects): Ship | undefined {
  try {
    const ship = JSON.parse(text) as Ship;
    if (!TIERS.includes(ship.hull)) return undefined;
    ship.upgrades.forEach((u) => objectOf(objects, idOf(u.type, u.tier)));
    problems(ship, objects); // reads everything
    return ship;
  } catch {
    return undefined;
  }
}
