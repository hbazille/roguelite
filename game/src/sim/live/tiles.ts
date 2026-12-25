import { isBridge } from "../objects";
import { edgeKey, groupsOf, keepTiles, key, largestOf, type PlacedComponent, type Position, type Ship, type Side, tilesOf } from "../ship";
import type { Barrier, LiveShip, Machine } from "./live";

/** It still has its floor. */
export const isStanding = (live: LiveShip, position: Position) => (live.tiles.get(key(...position))?.state.structure ?? 0) > 0;

/** The machine that stands on a tile now: not one that went to the reserve. */
export function machineAt(live: LiveShip, position: Position): Machine | undefined {
  const machine = live.machineOn.get(key(...position));
  return machine?.state.aside ? undefined : machine;
}

/** Finds the tiles that hold to the bridge, or to the largest part of the ship without it. To call when a tile is gone. */
export function updateLinks(live: LiveShip) {
  const groups = groupsOf([...live.tiles.values()].map((t) => t.position).filter((t) => isStanding(live, t)));
  const hasBridge = (group: Position[]) => group.some((t) => {
    const machine = machineAt(live, t);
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

/** The plan of what is left: without the lost tiles nor the machines in the reserve, with its doors as they are now. */
export function remainsOf(live: LiveShip): Ship {
  const { ship, machines, barriers } = live, stands = (position: Position) => isStanding(live, position);
  return {
    ...ship,
    tiles: ship.tiles.filter((t) => stands(t.position)),
    components: machines.filter((m) => !m.state.aside).map((m) => m.placed),
    upgrades: [...barriers.values()].filter((b) => isHeld(live, b)).map((b) => ({ ...b.upgrade, open: b.state.open })),
  };
}

/**
 * The plan of a ship after a battle: its lost tiles are gone, with their walls. Every machine is recovered: `loose` are those that lost all their
 * floor, and are in the reserve. One that still holds by a tile stays there, and needs the others to fly again.
 */
export function wreckOf({ ship, tiles, machines }: LiveShip): { ship: Ship; loose: PlacedComponent[] } {
  const stands = (position: Position) => (tiles.get(key(...position))?.state.structure ?? 0) > 0;
  const loose = machines.filter((m) => m.state.aside).map((m) => m.placed);
  return {
    loose,
    ship: { ...keepTiles(ship, stands), components: ship.components.filter((c) => !loose.includes(c)) },
  };
}
