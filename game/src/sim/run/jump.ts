import { slotsFor } from "../live";
import { isBridge, type Objects, objectOf } from "../objects";
import {
  carriedBy, cellsOf, groupsOf, key, largestOf, needed, type PlacedComponent, type Position, problems, type Ship, specOf, tilesOf,
} from "../ship";
import { build, holdAfter, whyNotBuild } from "./build";
import { slotsOn } from "./hold";
import type { Run } from "./run";
import { t } from "../../text";

/** The part of a ship that jumps: what holds to the bridge. What is left behind: components and tiles. */
export function castOff(ship: Ship, objects: Objects): { ship: Ship; components: PlacedComponent[]; tiles: number } {
  const cells = (c: PlacedComponent) => cellsOf(objectOf(objects, c.id), c).filter((cell) => cell.type === "ship").map((cell) => key(cell.x, cell.y));
  const bridge = ship.components.find((c) => isBridge(objectOf(objects, c.id))), steered = new Set(bridge ? cells(bridge) : []);
  const groups = groupsOf(ship.tiles.map((t) => t.position));
  const main = new Set((groups.find((g) => g.some((t) => steered.has(key(...t)))) ?? largestOf(groups)).map((t) => key(...t)));
  const holds = (position: Position) => main.has(key(...position)), stays = (c: PlacedComponent) => cells(c).every((cell) => main.has(cell));
  return {
    ship: {
      ...ship, tiles: ship.tiles.filter((t) => holds(t.position)), components: ship.components.filter(stays),
      upgrades: ship.upgrades.filter((u) => tilesOf(u).every(holds)),
    },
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
    ?? (slotsFor(holdAfter(run, ship)) > slotsOn(kept, run.objects) ? t("The storage is full") : undefined);
}

/** Jumps with this ship: what does not hold to it stays behind, and the spoils, the shop and the reserve too. */
export const leave = (run: Run, ship: Ship): Run =>
  ({ ...build(run, ship), ship: castOff(ship, run.objects).ship, spoils: undefined, shop: undefined, reserve: undefined });

/** If all its weapons that damage need missiles: without any left, it can no longer win. */
export const canRunDry = (ship: Ship, objects: Objects) =>
  !ship.components.map((c) => specOf(objectOf(objects, c.id))).some((spec) => spec.shot?.damage && !spec.ammo);
