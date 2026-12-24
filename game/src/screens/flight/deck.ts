import { Container } from "pixi.js";
import { isStanding, type LiveShip, type Machine, Sight } from "../../sim/live";
import { cellsOf, key, type Point, type Position } from "../../sim/ship";
import { openLiveShip } from "../../view/live";
import { TILE } from "../../view/objects";
import { Marks } from "../../view/ship";
import { machinesAt } from "./pointing";

/** First and last tiles taken by the floor of a ship. */
export function boundsOf({ ship }: LiveShip) {
  const xs = ship.tiles.map((t) => t.position[0]), ys = ship.tiles.map((t) => t.position[1]);
  return { left: Math.min(...xs), right: Math.max(...xs) + 1, top: Math.min(...ys), bottom: Math.max(...ys) + 1 };
}

/** A ship on the stage, with its own marks. `shift`: where it stands, in tiles. */
export async function openDeck(live: LiveShip, shift: Point) {
  const view = await openLiveShip(live), marks = new Marks(), machines = machinesAt(live);
  const root = new Container({ x: shift.x * TILE, y: shift.y * TILE });
  root.addChild(view, marks.below, marks.above);
  /** What can be pointed at there, for those who see the machines. */
  const machineAt = ([x, y]: Position): Machine | undefined => view.sight >= Sight.Places ? machines.get(key(x, y)) : undefined;
  return {
    root, live, view, marks, machineAt,
    /** From the stage to the tiles of this ship. */
    toTiles: ({ x, y }: Point): Point => ({ x: x / TILE - shift.x, y: y / TILE - shift.y }),
    /** The whole machine that is there, or the tile alone. */
    spotsAt(position: Position) {
      const machine = machineAt(position), [x, y] = position;
      return machine ? cellsOf(machine.object, machine.placed) : isStanding(live, position) ? [{ x, y }] : [];
    },
  };
}
export type Deck = Awaited<ReturnType<typeof openDeck>>;
