import { slotsFor } from "../live";
import { isBridge, type Objects, objectOf } from "../objects";
import {
  carriedBy, cellsOf, groupsOf, keepTiles, key, largestOf, needed, type PlacedComponent, type Position, problems, type Ship, specOf,
} from "../ship";
import { build, stockAfter, whyNotBuild } from "./build";
import { slotsOn, surplusOf } from "./hold";
import type { Run } from "./run";
import { t } from "../../text";

/** The part of a ship that jumps: what holds to the bridge, even by a single tile. What is left behind: components and tiles. */
export function castOff(ship: Ship, objects: Objects): { ship: Ship; components: PlacedComponent[]; tiles: number } {
  const cells = (c: PlacedComponent) => cellsOf(objectOf(objects, c.id), c).filter((cell) => cell.type === "ship").map((cell) => key(cell.x, cell.y));
  const bridge = ship.components.find((c) => isBridge(objectOf(objects, c.id))), steered = new Set(bridge ? cells(bridge) : []);
  const groups = groupsOf(ship.tiles.map((t) => t.position));
  const main = new Set((groups.find((g) => g.some((t) => steered.has(key(...t)))) ?? largestOf(groups)).map((t) => key(...t)));
  const holds = (position: Position) => main.has(key(...position)), stays = (c: PlacedComponent) => cells(c).some((cell) => main.has(cell));
  return {
    ship: { ...keepTiles(ship, holds), components: ship.components.filter(stays) },
    components: ship.components.filter((c) => !stays(c)), tiles: ship.tiles.length - main.size,
  };
}

/** Why a ship cannot leave, or nothing. */
export function whyGrounded(ship: Ship, objects: Objects): string | undefined {
  const lack = needed(ship, objects).find((n) => !n.found);
  if (lack) return t("No {name}", { name: lack.name.toLowerCase() });
  return problems(ship, objects)[0]?.rule ?? (carriedBy(ship, objects) < ship.tiles.length ? t("Too heavy to jump") : undefined);
}

/** Why the player cannot jump with this ship, or nothing. */
export function whyNotLeave(run: Run, ship: Ship): string | undefined {
  const { ship: kept } = castOff(ship, run.objects);
  return whyGrounded(kept, run.objects) ?? whyNotBuild(run, ship)
    ?? (slotsFor(run.hold) > slotsOn(kept, run.objects) ? t("The storage is full") : undefined)
    ?? (surplusOf(stockAfter(run, ship).reserve) ? t("Too many components in the reserve") : undefined);
}

/** Jumps with this ship: what does not hold to it stays behind, and the spoils and the shop too. The reserve follows. */
export const leave = (run: Run, ship: Ship): Run =>
  ({ ...build(run, ship), ship: castOff(ship, run.objects).ship, spoils: undefined, shop: undefined });

/** If all its weapons that damage need missiles: without any left, it can no longer win. */
export const canRunDry = (ship: Ship, objects: Objects) =>
  !ship.components.map((c) => specOf(objectOf(objects, c.id))).some((spec) => spec.shot?.damage && !spec.ammo);
