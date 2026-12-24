import { isBridge } from "../objects";
import { around, edgeKey, groupsOf, key, largestOf, type Position, type Ship, type Side, tilesOf } from "../ship";
import type { Barrier, LiveShip } from "./live";

/** It still has its floor. */
export const isStanding = (live: LiveShip, position: Position) => (live.tiles.get(key(...position))?.state.structure ?? 0) > 0;

/** At least one side faces space. */
export const isOuter = (position: Position, isFloor: (tile: Position) => boolean) => !around(position).every(isFloor);

/** Finds the tiles that hold to the bridge, or to the largest part of the ship without it. To call when a tile is gone. */
export function updateLinks(live: LiveShip) {
  const groups = groupsOf([...live.tiles.values()].map((t) => t.position).filter((t) => isStanding(live, t)));
  const hasBridge = (group: Position[]) => group.some((t) => {
    const machine = live.machineOn.get(key(...t));
    return !!machine && isBridge(machine.object);
  });
  const main = new Set((groups.find(hasBridge) ?? largestOf(groups)).map((t) => key(...t)));
  for (const [name, tile] of live.tiles) tile.state.linked = main.has(name);
}

/** A wall or a door stays as long as one of its two tiles. */
export const isHeld = (live: LiveShip, { upgrade }: Barrier) => tilesOf(upgrade).some((t) => isStanding(live, t));

/** The wall or the closed door on a side of a tile. */
export function barrierAt(live: LiveShip, position: Position, side: Side) {
  const barrier = live.barriers.get(edgeKey({ position, side }));
  return barrier?.state.open ? undefined : barrier;
}

/** The plan of what is left: without the lost tiles nor the machines that stood on them, with its doors as they are now. */
export function remainsOf(live: LiveShip): Ship {
  const { ship, machines, barriers } = live, stands = (position: Position) => isStanding(live, position);
  return {
    ...ship,
    tiles: ship.tiles.filter((t) => stands(t.position)),
    components: machines.filter((m) => m.tiles.every((t) => stands(t.position))).map((m) => m.placed),
    upgrades: [...barriers.values()].filter((b) => isHeld(live, b)).map((b) => ({ ...b.upgrade, open: b.state.open })),
  };
}

/**
 * The plan of a ship after a battle: its lost tiles are gone, with their walls, but every machine can be recovered,
 * even cut off or without floor under it.
 */
export function wreckOf({ ship, tiles }: LiveShip): Ship {
  const stands = (position: Position) => (tiles.get(key(...position))?.state.structure ?? 0) > 0;
  return { ...ship, tiles: ship.tiles.filter((t) => stands(t.position)), upgrades: ship.upgrades.filter((u) => tilesOf(u).every(stands)) };
}
